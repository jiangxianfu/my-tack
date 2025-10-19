# WeChat Mini Program API Contracts

## MetronomeController Interface

### startMetronome()
Starts the metronome with current settings

**Input**: None (uses current state)  
**Output**: 
```javascript
{
  success: boolean,
  message: string,
  data: {
    tempo: number,
    soundType: string,
    startTime: number
  }
}
```

**Behavior**:
- Validates current tempo is in range (40-200)
- Initializes timing engine with precise intervals
- Begins audio playback loop
- Updates state to isPlaying = true

### stopMetronome()
Stops the metronome and clears all timers

**Input**: None  
**Output**:
```javascript
{
  success: boolean,
  message: string,
  data: {
    sessionDuration: number,
    totalBeats: number,
    averageAccuracy: number
  }
}
```

**Behavior**:
- Clears all timing intervals
- Stops audio playback
- Updates session statistics
- Sets isPlaying = false

### setTempo(bpm)
Changes the metronome tempo

**Input**: 
```javascript
{
  bpm: number  // 40-200 inclusive
}
```

**Output**:
```javascript
{
  success: boolean,
  message: string,
  data: {
    newTempo: number,
    beatInterval: number
  }
}
```

**Behavior**:
- Validates BPM is within allowed range
- If playing: adjusts timing without interruption
- Updates beat interval calculation
- Saves to preferences

### setSoundType(type)
Switches between voice and wooden fish sounds

**Input**:
```javascript
{
  type: string  // 'voice' | 'wooden-fish'
}
```

**Output**:
```javascript
{
  success: boolean,
  message: string,
  data: {
    soundType: string,
    audioReady: boolean
  }
}
```

**Behavior**:
- Validates sound type is supported
- Switches audio context without timing interruption
- Preloads new audio if needed
- Saves preference

### getState()
Returns current metronome state

**Input**: None  
**Output**:
```javascript
{
  success: boolean,
  data: {
    isPlaying: boolean,
    currentTempo: number,
    soundType: string,
    currentBeat: number,
    sessionBeats: number,
    sessionDuration: number
  }
}
```

## AudioManager Interface

### preloadAudio()
Preloads all audio files at app startup

**Input**: None  
**Output**:
```javascript
{
  success: boolean,
  message: string,
  data: {
    voiceFilesLoaded: number,
    woodenFishLoaded: boolean,
    totalLoadTime: number
  }
}
```

### playBeat(soundType, beatNumber)
Plays a single beat sound

**Input**:
```javascript
{
  soundType: string,    // 'voice' | 'wooden-fish'
  beatNumber: number    // 1-4 for voice, ignored for wooden-fish
}
```

**Output**:
```javascript
{
  success: boolean,
  latency: number,      // Actual playback latency in ms
  timestamp: number     // When sound actually played
}
```

### setVolume(level)
Adjusts master volume

**Input**:
```javascript
{
  level: number  // 0.0 - 1.0
}
```

**Output**:
```javascript
{
  success: boolean,
  volume: number
}
```

## TimingEngine Interface

### calculateInterval(bpm)
Calculates precise beat interval for given BPM

**Input**:
```javascript
{
  bpm: number  // 40-200
}
```

**Output**:
```javascript
{
  interval: number,     // Milliseconds between beats
  accuracy: number      // Expected timing accuracy
}
```

### startTiming(callback)
Begins precise timing loop with drift correction

**Input**:
```javascript
{
  callback: function    // Function to call on each beat
}
```

**Output**:
```javascript
{
  success: boolean,
  intervalId: number,
  startTime: number
}
```

### stopTiming()
Stops timing loop and reports accuracy

**Input**: None  
**Output**:
```javascript
{
  success: boolean,
  totalDrift: number,   // Accumulated drift in ms
  accuracy: number,     // Average accuracy percentage
  beatCount: number
}
```

## StorageHelper Interface

### savePreferences(prefs)
Saves user preferences to local storage

**Input**:
```javascript
{
  tempo: number,
  soundType: string,
  volume: number
}
```

**Output**:
```javascript
{
  success: boolean,
  saved: object
}
```

### loadPreferences()
Loads user preferences from local storage

**Input**: None  
**Output**:
```javascript
{
  success: boolean,
  data: {
    tempo: number,
    soundType: string,
    volume: number,
    sessionCount: number,
    totalBeats: number
  }
}
```

## Error Handling

All API methods return standardized error responses:

```javascript
{
  success: false,
  error: {
    code: string,     // ERROR_INVALID_TEMPO, ERROR_AUDIO_LOAD, etc.
    message: string,  // Human-readable error description
    details: object   // Additional error context
  }
}
```

**Common Error Codes**:
- `ERROR_INVALID_TEMPO`: BPM outside 40-200 range
- `ERROR_AUDIO_LOAD`: Failed to load audio files
- `ERROR_TIMING_PRECISION`: Cannot maintain required accuracy
- `ERROR_INVALID_SOUND_TYPE`: Unknown sound type specified
- `ERROR_STORAGE_FAILED`: Local storage operation failed