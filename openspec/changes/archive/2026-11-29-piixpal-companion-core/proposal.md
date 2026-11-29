# Proposal: Piixpal Companion Core

## Why
TypeRun's signature visual twist is a custom pixel-art companion perching on the code card's top border, reacting to typing speed, typos, and completion, racing alongside a translucent/dithered ghost pal.

## What Changes
- Add `@typerun/piixpal-core` (`packages/piixpal-core`) implementing `PiixpalPort` from `@typerun/contracts`.
- Define crisp 12x12 integer pixel-matrix sprites (`idle`, `nap`, `walk`, `sprint`, `stumble`, `celebrate`) using palette indices (`0 = transparent`, `1 = primary`, `2 = accent`, `3 = eye/detail`, `4 = blush/alert`).
- Implement state machine reacting to `player_progress`, `player_stumble`, `player_celebrate`, `ghost_progress`, `set_reduced_motion`, `tick`, and `reset`.
- Add Vitest unit tests.

## Out of Scope
- HTML Canvas / DOM rendering and CSS border positioning (handled in `apps/web`).
