# piixpal-core Specification

## Purpose
TBD - created by archiving change piixpal-companion-core. Update Purpose after archive.

## Requirements

### Requirement: Integer Pixel-Matrix Sprites & Mood Machine
The `@typerun/piixpal-core` module SHALL implement `PiixpalPort` with 12x12 integer pixel-matrix sprites for `idle`, `nap`, `walk`, `sprint`, `stumble`, and `celebrate` moods.

#### Scenario: Stumble on typo and recover
- **WHEN** `player_stumble` is dispatched
- **THEN** player mood becomes `"stumble"`, and after 450ms of `tick`s it recovers

#### Scenario: Celebrate on completion
- **WHEN** `player_celebrate` is dispatched
- **THEN** player mood becomes `"celebrate"` and `progressPercent` is `100`

### Requirement: Ghost Pal & Reduced Motion Accessibility
The `@typerun/piixpal-core` module SHALL expose a dithered ghost pal actor when enabled and keep pals calm/seated when `reducedMotion` is `true`.

#### Scenario: Reduced motion keeps pals calm
- **WHEN** `set_reduced_motion(true)` is active
- **THEN** `frameIndex` stays `0` and moving moods stay calm (`idle`)
