# Data Model: Music Metronome

**Feature**: Music Metronome with Voice and Wooden Fish Sounds  
**Created**: October 18, 2025  
**Phase**: 1 - Design

## Core Entities

### MetronomeState
Represents the current operational state of the metronome

**Fields**:
- `isPlaying`: Boolean - Whether metronome is currently playing beats
- `currentTempo`: Number (40-200) - Current BPM setting
- `soundType`: String ['voice', 'wooden-fish'] - Selected audio type
- `currentBeat`: Number (1-4) - Current beat in the cycle for voice counting
- `beatCount`: Number - Total beats played in current session
- `startTime`: Number - Timestamp when current session started
- `lastBeatTime`: Number - Timestamp of last beat played

**Validation Rules**:
- `currentTempo` must be integer between 40-200 inclusive
- `soundType` must be one of predefined values
- `currentBeat` resets to 1 after reaching 4 (for voice counting)
- All timestamps use `performance.now()` for precision

**State Transitions**:
- Stopped → Playing: Initialize timing, reset beat counter
- Playing → Stopped: Clear intervals, save session data
- Tempo change while playing: Recalculate intervals without stopping
- Sound type change: Switch audio context without timing interruption

### AudioManager
Manages audio playback and timing precision

**Fields**:
- `audioContexts`: Object - Pre-loaded audio contexts for each sound type
- `voiceFiles`: Array - Audio contexts for Chinese numbers ["一", "二", "三", "四"]
- `woodenFishFile`: Object - Audio context for wooden fish sound
- `isLoaded`: Boolean - Whether all audio files are preloaded
- `volume`: Number (0-1) - Master volume level

**Validation Rules**:
- All audio contexts must be preloaded before first playback
- Volume must be between 0 and 1
- Audio files must be validated for proper format and duration

### TimingEngine
Handles precise beat timing and drift correction

**Fields**:
- `intervalId`: Number - Reference to setInterval timer
- `expectedTime`: Number - When next beat should occur
- `drift`: Number - Accumulated timing drift in milliseconds
- `beatInterval`: Number - Calculated interval between beats (60000/BPM)
- `correctionThreshold`: Number - Maximum acceptable drift (2ms)

**Validation Rules**:
- `beatInterval` must be recalculated when tempo changes
- `drift` must be monitored and corrected when exceeding threshold
- Timing corrections must not introduce audio glitches

### UserPreferences
Stores persistent user settings

**Fields**:
- `lastTempo`: Number (40-200) - Last used tempo setting
- `preferredSoundType`: String ['voice', 'wooden-fish'] - Last used sound type
- `volume`: Number (0-1) - User's volume preference
- `sessionCount`: Number - Total sessions played
- `totalBeats`: Number - Lifetime beat count

**Validation Rules**:
- All fields have same validation as corresponding MetronomeState fields
- Persistence uses WeChat Mini Program local storage
- Default values provided for first-time users

## Relationships

```
MetronomeState
├── uses → AudioManager (for sound playback)
├── uses → TimingEngine (for precise timing)
└── syncs → UserPreferences (for persistence)

AudioManager
├── contains → voiceFiles[4] (Chinese counting audio)
└── contains → woodenFishFile (percussion audio)

TimingEngine
└── monitors → MetronomeState.currentTempo (for interval calculation)

UserPreferences
└── mirrors → MetronomeState (for session persistence)
```

## Data Flow

1. **App Initialization**:
   - Load UserPreferences from local storage
   - Initialize AudioManager and preload all audio files
   - Set MetronomeState defaults from preferences

2. **Start Playing**:
   - TimingEngine calculates beat interval from currentTempo
   - Set MetronomeState.isPlaying = true
   - Begin timing loop with drift correction
   - AudioManager plays appropriate sound based on soundType

3. **Beat Playback**:
   - TimingEngine triggers beat event
   - MetronomeState.currentBeat increments (resets at 4 for voice)
   - AudioManager plays corresponding audio file
   - TimingEngine measures actual vs expected timing

4. **Settings Change**:
   - Update MetronomeState fields
   - If playing: adjust TimingEngine without stopping
   - Save to UserPreferences for persistence

5. **Stop Playing**:
   - Clear TimingEngine intervals
   - Set MetronomeState.isPlaying = false
   - Update session statistics in UserPreferences