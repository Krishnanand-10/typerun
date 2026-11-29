# Design: Science Paragraphs & 1-Min Timed Mode

## Timed Mode (`60_000ms`)
- `@typerun/typing-engine` accepts `set_time_limit` (`timeLimitMs: number | null`).
- On `type_char`, `smart_enter`, `smart_tab`, or `tick` while `status === "running"`, if `timeLimitMs !== null` and `timestampMs - startTimestampMs >= timeLimitMs`, the engine clamps `endTimestampMs = startTimestampMs + timeLimitMs`, sets `status = "completed"`, and emits `session_completed`.
- `remainingMs` is `Math.max(0, timeLimitMs - elapsedMs)` when `timeLimitMs !== null`, else `null`.

## Science Paragraphs & Auto-Rotation
- Curated paragraphs in `physics`, `chemistry`, `biology`, and `science` are ~500–650 characters (~90–115 words, wrapping to 10–12 lines in the arena card), sized to be typable within ~1 minute.
- `next_snippet` command in `ArenaController` rotates to the next snippet in the active category (wrapping around).
- In `TEXT` mode, completing a paragraph automatically advances to the next science paragraph after a brief celebration pause.
