# science-and-timed-mode Specification

## Purpose
TBD - created by archiving change science-paragraphs-and-1min-mode. Update Purpose after archive.

## Requirements

### Requirement: Science Paragraphs (Physics, Chemistry, Biology, Science)
The `@typerun/snippets` catalog SHALL include curated 10–12 line (~500–650 char) normal-text paragraphs for `physics`, `chemistry`, `biology`, and `science` under `category: "text"`.

#### Scenario: Filter science text paragraphs
- **WHEN** `catalog.list({ language: "physics" })` is called
- **THEN** at least two physics paragraphs of ~450–700 characters are returned with `category === "text"`

### Requirement: 1-Minute Timed Typing Mode
The `@typerun/typing-engine` and `ArenaController` SHALL support a `60_000ms` (`1 min`) timed mode that counts down `remainingMs` and automatically completes the session when 60 seconds elapse.

#### Scenario: Session completes automatically at 60 seconds
- **WHEN** `set_time_limit(60000)` is active and `tick` is dispatched 60,000ms after start
- **THEN** `status` becomes `"completed"`, `remainingMs` is `0`, and `session_completed` is emitted
