# web-arena Specification

## Purpose
TBD - created by archiving change web-shell-and-arena-ui. Update Purpose after archive.

## Requirements

### Requirement: Single Composition Root Wiring
`apps/web/src/bootstrap.ts` SHALL be the sole module in `apps/web` importing concrete domain packages, exposing `ArenaController` from `@typerun/contracts` to the React UI.

#### Scenario: End-to-end typing and ghost delta flow through ArenaController
- **WHEN** `key_char` commands complete a snippet via `createArenaController`
- **THEN** `typing.status` becomes `"completed"`, `ghost.personalBest` is saved, and `piixpal.player.mood` becomes `"celebrate"`

### Requirement: Piixpal Retro UI & Non-Blocking Pixel Overlay
The web UI SHALL render high-contrast `#0b0b0c` dark / `#f4f4f0` light surfaces with sharp borders, optional CRT scanline & Bayer-dither toggles, and integer-grid pixel pals perched on the code card's top border.

#### Scenario: Reduced motion disables pal sprint animation
- **WHEN** `set_retro_fx({ reducedMotion: true })` is dispatched
- **THEN** `piixpal.reducedMotion` is `true` and pals remain calm
