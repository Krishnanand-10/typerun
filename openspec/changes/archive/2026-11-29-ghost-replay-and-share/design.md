# Design: `@typerun/ghost-replay`

## URL-Hash Codec (`ReplayCodecPort`)
- Pure JS/TS base64url encoder/decoder (no `window.btoa`/`atob` needed, works identically in Node and browsers via `TextEncoder`/`TextDecoder` + RFC 4648 base64url table).
- Encodes compact payload `{ v: 1, s: snippetId, l: label, w: netWpm, a: accuracyPercent, d: durationMs, f: [[elapsedMs, cursorIndex, progressPercent], ...] }`.
- `encodeToHash(replay)` returns `"#ghost=<base64url>"`.
- `decodeFromHash(hash)` accepts `"#ghost=..."`, `"ghost=..."`, or raw token, validates schema, and returns `GhostReplay | null`.

## Delta Interpolation
- Given `elapsedMs`, binary-searches or linearly scans `activeGhost.frames` to linearly interpolate `ghostProgressPercent` and `ghostCursorIndex`.
- `progressDeltaPercent = playerProgressPercent - ghostProgressPercent` (positive = player ahead).
- `timeDeltaMs`: compares `elapsedMs` against the ghost's interpolated timestamp at `playerProgressPercent` (negative = player faster/ahead, positive = player behind).
