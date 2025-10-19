# Tasks: Music Metronome with Voice and Wooden Fish Sounds

**Input**: Design documents from `/specs/001-music-metronome/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Tests are not explicitly requested in the feature specification, so test tasks are omitted.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions
Based on WeChat Mini Program structure from plan.md

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic WeChat Mini Program structure

- [x] T001 Create WeChat Mini Program project structure with pages/, utils/, assets/ directories
- [x] T002 Initialize app.json with page routing configuration for main metronome page
- [x] T003 [P] Create app.js with global app lifecycle and initialization logic
- [x] T004 [P] Create app.wxss with global styles for the metronome application
- [x] T005 [P] Create project.config.json for WeChat Developer Tools configuration
- [x] T006 [P] Create sitemap.json for SEO configuration
- [x] T007 [P] Setup assets/audio/ directory structure with voice/ and wooden-fish/ subdirectories

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core audio and utility infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T008 Create audio assets: Chinese voice files (1.mp3, 2.mp3, 3.mp3, 4.mp3) in assets/audio/voice/
- [x] T009 Create wooden fish audio file (beat.mp3) in assets/audio/wooden-fish/
- [x] T010 [P] Implement TimingEngine utility class in utils/tempo-calculator.js with BPM calculation and drift correction
- [x] T011 [P] Implement AudioManager utility class in utils/audio-manager.js with preloading and playback logic
- [x] T012 [P] Implement StorageHelper utility class in utils/storage-helper.js for user preferences persistence
- [x] T013 Create base page structure for pages/index/ with index.js, index.wxml, index.wxss, index.json

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Basic Metronome with Tempo Control (Priority: P1) 🎯 MVP

**Goal**: Core metronome functionality with start/stop controls and adjustable tempo (40-200 BPM)

**Independent Test**: Can set tempo to 120 BPM, start metronome, and verify consistent beat intervals. Can adjust tempo while playing and verify immediate tempo change.

### Implementation for User Story 1

- [x] T014 [P] [US1] Implement MetronomeState management in pages/index/index.js with tempo, playing state, and beat tracking
- [x] T015 [P] [US1] Create main metronome UI layout in pages/index/index.wxml with tempo display and play/stop controls
- [x] T016 [P] [US1] Style metronome interface in pages/index/index.wxss with large, touch-friendly controls
- [x] T017 [US1] Implement tempo adjustment controls (increment/decrement buttons or slider) in pages/index/index.wxml
- [x] T018 [US1] Connect timing engine to audio playback for basic beat functionality in pages/index/index.js
- [x] T019 [US1] Implement start/stop metronome logic with proper timing initialization in pages/index/index.js
- [x] T020 [US1] Add real-time tempo adjustment without interrupting playback in pages/index/index.js
- [x] T021 [US1] Implement tempo validation (40-200 BPM range) with user feedback in pages/index/index.js
- [x] T022 [US1] Add visual feedback for current beat (flashing or animation) in pages/index/index.wxml and index.wxss

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Sound Selection Between Voice and Wooden Fish (Priority: P2)

**Goal**: Allow users to switch between Chinese voice counting and wooden fish percussion sounds

**Independent Test**: Can switch between voice and wooden fish sounds while metronome is running and verify distinct audio output for each type without timing interruption.

### Implementation for User Story 2

- [x] T023 [P] [US2] Add sound type selection controls to main UI in pages/index/index.wxml
- [x] T024 [P] [US2] Style sound selection interface in pages/index/index.wxss with clear visual indicators
- [x] T025 [US2] Implement sound type state management in pages/index/index.js
- [x] T026 [US2] Connect voice counting logic with beat number cycling (1-4) in pages/index/index.js
- [x] T027 [US2] Implement seamless sound switching during playback in pages/index/index.js
- [x] T028 [US2] Add sound type persistence using StorageHelper in pages/index/index.js
- [x] T029 [US2] Ensure consistent volume levels across sound types in utils/audio-manager.js
- [x] T030 [US2] Add visual indicators for current sound type selection in pages/index/index.wxml

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Tempo Range and Precision Control (Priority: P3)

**Goal**: Enhanced tempo control with full 40-200 BPM range support and precision timing

**Independent Test**: Can set tempo to edge values (40 BPM, 200 BPM) and verify accurate timing. Can use fine-grained controls for 1 BPM adjustments.

### Implementation for User Story 3

- [x] T031 [P] [US3] Enhance tempo controls with fine-grained adjustment (1 BPM increments) in pages/index/index.wxml
- [x] T032 [P] [US3] Implement edge case handling for minimum (40 BPM) and maximum (200 BPM) tempos in pages/index/index.js
- [x] T033 [US3] Add precision timing validation and accuracy monitoring in utils/tempo-calculator.js
- [x] T034 [US3] Implement timing drift correction for long practice sessions in utils/tempo-calculator.js
- [x] T035 [US3] Add tempo input validation with user-friendly error messages in pages/index/index.js
- [x] T036 [US3] Enhance tempo display with better precision and visual feedback in pages/index/index.wxml
- [x] T037 [US3] Add session statistics tracking (total beats, session duration) in pages/index/index.js

**Checkpoint**: All user stories should now be independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories and final quality assurance

- [x] T038 [P] Implement app lifecycle handling (onShow, onHide) for proper audio management in app.js
- [x] T039 [P] Add error handling for audio loading failures with user feedback in utils/audio-manager.js
- [x] T040 [P] Optimize audio file preloading for faster app startup in utils/audio-manager.js
- [x] T041 [P] Add device sleep/wake handling to maintain timing accuracy in pages/index/index.js
- [x] T042 [P] Implement battery optimization for extended practice sessions in utils/tempo-calculator.js
- [x] T043 Code cleanup and performance optimization across all components
- [x] T044 [P] Add accessibility features for better usability in pages/index/index.wxml
- [x] T045 Validate package size requirements (<2MB) and optimize if needed
- [x] T046 Run quickstart.md validation and testing procedures

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-5)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Phase 6)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - Integrates with US1 but independently testable
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - Enhances US1 but independently testable

### Within Each User Story

- Models/state management before UI components
- Core functionality before visual enhancements
- Basic implementation before integration features
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, all user stories can start in parallel (if team capacity allows)
- UI layout and styling tasks within each story can run in parallel
- Audio assets creation and utility class implementation can run in parallel

---

## Parallel Example: User Story 1

```bash
# Launch parallel implementation tasks for User Story 1:
Task: "Implement MetronomeState management in pages/index/index.js"
Task: "Create main metronome UI layout in pages/index/index.wxml"
Task: "Style metronome interface in pages/index/index.wxss"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently
5. Deploy/demo basic metronome functionality

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP - basic metronome!)
3. Add User Story 2 → Test independently → Deploy/Demo (+ sound selection)
4. Add User Story 3 → Test independently → Deploy/Demo (+ precision controls)
5. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (core metronome)
   - Developer B: User Story 2 (sound selection) 
   - Developer C: User Story 3 (precision controls)
3. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- WeChat Mini Program structure requires specific file organization
- Audio assets must be created before utility implementation
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Focus on ±2ms timing accuracy requirement throughout implementation