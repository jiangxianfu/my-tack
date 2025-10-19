# Feature Specification: Music Metronome with Voice and Wooden Fish Sounds

**Feature Branch**: `001-music-metronome`  
**Created**: October 18, 2025  
**Status**: Draft  
**Input**: User description: "我要开发一款音乐节拍器，要求可以播放人声和木鱼声，并且可以调节节拍。"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Basic Metronome with Tempo Control (Priority: P1)

A musician needs to practice at a specific tempo by hearing regular beats they can follow. They open the metronome, set their desired tempo (e.g., 120 BPM), and start practicing while the metronome provides steady timing.

**Why this priority**: Core functionality that delivers immediate value - without tempo control and basic beat playback, the tool would be unusable. This is the foundation all other features build upon.

**Independent Test**: Can be fully tested by setting a tempo and verifying consistent beat intervals, delivering immediate practice value to musicians.

**Acceptance Scenarios**:

1. **Given** the metronome is stopped, **When** user sets tempo to 120 BPM and starts metronome, **Then** beats play at exactly 120 beats per minute with consistent timing
2. **Given** the metronome is playing at 100 BPM, **When** user adjusts tempo to 140 BPM, **Then** beat interval immediately adjusts to new tempo without stopping
3. **Given** the metronome is playing, **When** user clicks stop button, **Then** metronome immediately stops playing beats

---

### User Story 2 - Sound Selection Between Voice and Wooden Fish (Priority: P2)

A musician wants to choose between different metronome sounds based on their practice needs or personal preference. They can switch between human voice counting and traditional wooden fish percussion sounds.

**Why this priority**: Sound variety significantly enhances user experience and accommodates different musical styles and preferences. Essential for user satisfaction but builds on basic functionality.

**Independent Test**: Can be tested by switching between sound types while metronome is running and verifying distinct audio output for each sound type.

**Acceptance Scenarios**:

1. **Given** metronome is set to voice sound, **When** user starts metronome, **Then** clear human voice counts beats (e.g., "one, two, three, four")
2. **Given** metronome is set to wooden fish sound, **When** user starts metronome, **Then** wooden fish percussion sound plays on each beat
3. **Given** metronome is playing with voice sound, **When** user switches to wooden fish sound, **Then** sound immediately changes to wooden fish without interrupting timing

---

### User Story 3 - Tempo Range and Precision Control (Priority: P3)

A musician needs precise tempo control for different musical pieces, from very slow practice sessions to fast performances. They can set specific BPM values within a practical range for musical practice.

**Why this priority**: Enhanced functionality that provides professional-level precision. Important for serious musicians but not essential for basic use.

**Independent Test**: Can be tested by setting various tempo values across the full range and verifying accurate timing at each setting.

**Acceptance Scenarios**:

1. **Given** tempo control is available, **When** user sets tempo to minimum value (40 BPM), **Then** metronome plays at exactly 40 beats per minute
2. **Given** tempo control is available, **When** user sets tempo to maximum value (200 BPM), **Then** metronome plays at exactly 200 beats per minute
3. **Given** tempo is set to any value, **When** user fine-tunes tempo using increment/decrement controls, **Then** tempo adjusts by 1 BPM increments

---

### Edge Cases

- What happens when user tries to set tempo outside valid range (below 40 or above 200 BPM)?
- How does system handle audio playback when device volume is muted or very low?
- What occurs if user rapidly switches between sound types multiple times?
- How does metronome behave when device goes to sleep or app loses focus?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide adjustable tempo control with range from 40 to 200 beats per minute
- **FR-002**: System MUST play beats at precisely timed intervals matching the set BPM with accuracy within ±2ms
- **FR-003**: System MUST offer two distinct sound options: human voice counting and wooden fish percussion
- **FR-004**: Users MUST be able to start and stop the metronome with immediate response
- **FR-005**: Users MUST be able to change tempo while metronome is running without interrupting playback
- **FR-006**: Users MUST be able to switch between sound types while metronome is running
- **FR-007**: System MUST display current tempo setting clearly and update in real-time
- **FR-008**: System MUST provide tempo adjustment controls (increment/decrement buttons or slider)
- **FR-009**: Voice sound MUST clearly articulate beat numbers in Chinese (e.g., "一, 二, 三, 四")
- **FR-010**: System MUST maintain consistent volume levels across different sound types

### Key Entities

- **Tempo Setting**: Represents the current BPM value (40-200), controls beat interval timing
- **Sound Type**: Represents selected audio type (voice or wooden fish), determines which audio files/sounds are played
- **Beat Event**: Represents individual metronome beats, triggered at precise intervals based on tempo
- **Metronome State**: Represents current operational status (stopped, playing), controls user interface and audio playback

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Musicians can set and hear accurate tempo within 3 seconds of opening the application
- **SC-002**: Tempo accuracy maintains within ±2ms precision at any BPM setting between 40-200
- **SC-003**: Users can successfully switch between voice and wooden fish sounds in under 1 second
- **SC-004**: 95% of users can complete basic metronome operation (set tempo, start, stop) on first attempt without instruction
- **SC-005**: Metronome runs continuously for at least 30 minutes without timing drift or audio glitches
- **SC-006**: Sound switching occurs seamlessly without audible gaps or timing disruption

## Assumptions

- Users have basic understanding of musical tempo and BPM concepts
- Device has functional audio output capabilities
- Standard mobile/desktop audio latency is acceptable for musical practice
- Voice counting will use numerical beats (1, 2, 3, 4) rather than complex musical terminology
- Wooden fish sound refers to traditional Buddhist wooden fish percussion instrument sound
- Users primarily practice in 4/4 time signature (extendable to other time signatures in future versions)

