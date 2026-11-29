# typing-engine Specification

## Purpose
TBD - created by archiving change typing-engine-core. Update Purpose after archive.

## Requirements

### Requirement: Zero-Latency Typing State Machine
The `@typerun/typing-engine` module SHALL implement `TypingEnginePort`, advancing character states (`pending`, `correct`, `incorrect`), supporting `backspace`, `smart_enter`, `smart_tab`, `tick`, and `reset`, and emitting typed `TypingEvent`s.

#### Scenario: Typing correct characters completes session
- **WHEN** all characters of a loaded snippet are typed correctly with timestamps
- **THEN** `status` transitions `idle` -> `running` -> `completed`, `progressPercent` reaches `100`, and `session_started`, `keystroke_accepted`, and `session_completed` events are emitted

#### Scenario: Typo and backspace recovery
- **WHEN** an incorrect character is typed and then `backspace` is dispatched
- **THEN** `typo_recorded` is emitted, `errorCount` increments, `backspace` reverts the char state to `pending`, and `activeErrors` decreases

### Requirement: WPM, Accuracy, and Latency Analytics
The `@typerun/typing-engine` module SHALL compute net WPM, raw WPM, accuracy %, and aggregate slowest keys and slowest bigrams from per-keystroke timestamp deltas.

#### Scenario: Slowest key and bigram aggregation
- **WHEN** characters are typed with varying timestamp intervals
- **THEN** `slowestKeys` and `slowestBigrams` report averages and max latencies sorted slowest-first
