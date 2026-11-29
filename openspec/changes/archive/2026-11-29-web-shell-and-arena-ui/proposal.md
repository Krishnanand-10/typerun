# Proposal: Web Shell & Piixpal Arena UI

## Why
Provide the playable TypeRun web application wiring all pure domain modules through `apps/web/src/bootstrap.ts` and rendering the Piixpal-inspired neo-retro typing arena, ghost racer, and analytics HUD.

## What Changes
- Scaffold `apps/web` with Vite, React 19, and `@typerun/contracts`.
- Implement `apps/web/src/bootstrap.ts` as the sole composition root exporting `createArenaController` and `bootstrapWebArena`.
- Implement Piixpal neo-retro dark/light theme (`#0b0b0c` / `#f4f4f0`), sharp 1px–2px borders, CRT scanline & Bayer-dither toggles, and `prefers-reduced-motion` support.
- Implement `PiixpalOverlay` using integer-grid `<canvas>` (`image-rendering: pixelated`), `pointer-events: none` non-blocking overlay with active-pixel hit-testing, perching player & dithered ghost pals on the code card's top border.
- Add composition-root integration tests in `apps/web/src/bootstrap.test.ts`.

## Out of Scope
- Backend persistence or user accounts (replays persist in `localStorage` and share via `#ghost=` URL hash).
