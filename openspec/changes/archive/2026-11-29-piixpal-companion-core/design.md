# Design: `@typerun/piixpal-core`

## Pixel Matrices
- Every sprite frame is a `12x12` integer `PixelGrid` (`0..4`), zero SVGs, zero DOM/Canvas imports.
- Palette indices:
  - `0`: transparent
  - `1`: primary body
  - `2`: highlight / ear / tail accent
  - `3`: dark outline / eyes
  - `4`: alert / blush / celebrate spark

## Mood Transitions
- `player_stumble` -> `"stumble"` for 450ms, then recovers to `"idle"` / `"walk"` / `"sprint"`.
- `player_celebrate` -> `"celebrate"` until `reset`.
- `player_progress` -> `"sprint"` if `netWpm >= 60`, `"walk"` otherwise.
- `tick` -> if idle for > 6000ms, transitions `"idle"` -> `"nap"`; advances animation `frameIndex` every 180ms (unless `reducedMotion` is `true`, in which case pals stay calm at frame `0` in `"idle"` or `"celebrate"`).
- Ghost actor mirrors `ghost_progress` with `dithered: true` and `"sprint"` / `"celebrate"` / `"idle"` moods.
