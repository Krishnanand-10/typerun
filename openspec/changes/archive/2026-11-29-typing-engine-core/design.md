# Design: `@typerun/typing-engine`

## State & Immutability
- Maintains internal mutable state for zero-allocation keystroke processing, returning fresh immutable `TypingSnapshot` objects on `getSnapshot()` / `dispatch()`.
- Depends only on `@typerun/contracts` (zero DOM/React/browser globals; timestamps are passed via commands).

## Metrics Formulas
- `elapsedMs`: `endTimestampMs - startTimestampMs` when completed, `lastTimestampMs - startTimestampMs` while running, `0` when idle.
- `rawWpm`: `(totalKeystrokes / 5) / minutes` (for `minutes > 0`).
- `netWpm`: `Math.max(0, ((correctChars - activeErrors) / 5) / minutes)` (where `correctChars` = count of `"correct"` charStates).
- `accuracyPercent`: `totalKeystrokes === 0 ? 100 : ((totalKeystrokes - errorCount) / totalKeystrokes) * 100`.
- `slowestKeys`: Top 5 expected characters sorted by descending `avgMs` (excluding the first keystroke which has `deltaMs = 0`).
- `slowestBigrams`: Top 5 consecutive expected character pairs (`prevChar + currChar`) sorted by descending `avgMs`.
