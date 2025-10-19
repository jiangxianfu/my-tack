# Research: Music Metronome WeChat Mini Program

**Feature**: Music Metronome with Voice and Wooden Fish Sounds  
**Research Date**: October 18, 2025  
**Phase**: 0 - Technical Research

## Audio Management in WeChat Mini Programs

**Decision**: Use `wx.createInnerAudioContext()` for precise audio playback  
**Rationale**: 
- Provides the most control over audio timing and playback
- Supports preloading for minimal latency
- Allows precise timing control needed for metronome accuracy (±2ms requirement)
- Better performance than `wx.playBackgroundAudio` for short, repetitive sounds

**Alternatives considered**:
- `wx.playBackgroundAudio`: Designed for music playback, not precise timing
- Web Audio API: Not available in WeChat Mini Program environment
- `wx.playVoice`: Limited to voice recordings, less control over timing

## High-Precision Timing Implementation

**Decision**: Combine `setInterval` with `performance.now()` for timing correction  
**Rationale**:
- `setInterval` alone has drift issues over time
- `performance.now()` provides microsecond precision for timing correction
- Compensate for audio context latency by calculating actual vs expected timing
- Pre-schedule next beat based on timing analysis

**Alternatives considered**:
- `setTimeout` recursive calls: Less predictable timing
- Simple `setInterval`: Accumulates timing drift
- WeChat's `wx.setInterval`: Same limitations as standard setInterval

## Audio File Strategy

**Decision**: Pre-load all audio files at app startup, use single wooden fish sound with programmatic counting  
**Rationale**:
- Minimizes latency during playback switching
- Chinese voice requires 4 separate files ("一", "二", "三", "四")
- Wooden fish uses single sound file repeated
- Keep total audio assets under 1MB for package size optimization

**Alternatives considered**:
- Load on-demand: Introduces latency during sound switching
- Synthesized audio: Not available in Mini Program environment
- Multiple wooden fish variations: Unnecessary complexity for consistent beat

## BPM Range and Accuracy

**Decision**: Implement 40-200 BPM range with 1 BPM increments and ±2ms accuracy target  
**Rationale**:
- 40 BPM = 1.5s intervals (very slow practice)
- 200 BPM = 0.3s intervals (fastest practical tempo)
- 1 BPM increments provide sufficient granularity
- ±2ms accuracy achievable with timing correction algorithms

**Alternatives considered**:
- Wider range (20-300 BPM): Less practical, harder to maintain accuracy
- Sub-BPM increments (0.5 BPM): Unnecessary precision for musical practice
- Looser accuracy (±10ms): Noticeable to trained musicians

## User Interface Design

**Decision**: Single-page design with large tempo display, sound toggle, and play/stop controls  
**Rationale**:
- Minimalist interface as specified by user requirements
- Large touch targets for easy use during practice
- Real-time tempo adjustment without navigation
- Visual feedback for current beat (flashing or animation)

**Alternatives considered**:
- Multi-page navigation: Overcomplicates simple functionality
- Advanced features (time signatures): Out of scope for MVP
- Complex audio visualizations: Adds unnecessary complexity

## Local Storage Strategy

**Decision**: Use `wx.setStorageSync`/`wx.getStorageSync` for tempo and sound type persistence  
**Rationale**:
- Simple key-value storage for user preferences
- Synchronous operations suitable for small data amounts
- Persists between app sessions
- No network dependency

**Alternatives considered**:
- Cloud storage: Overkill for simple preferences
- No persistence: Poor user experience
- Database: Unnecessary complexity for simple key-value data

## Performance Optimization

**Decision**: Implement audio context pooling and background processing optimization  
**Rationale**:
- Pre-create audio contexts to minimize creation overhead
- Use app lifecycle events to pause/resume timing when app backgrounded
- Optimize for battery usage during extended practice sessions

**Alternatives considered**:
- No optimization: Poor battery life and performance
- Complex caching: Unnecessary for simple audio files
- Background audio continuation: Not required for metronome use case