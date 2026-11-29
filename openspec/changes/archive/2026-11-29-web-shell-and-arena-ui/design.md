# Design: `apps/web` Thin Shell & Composition Root

## Composition Root (`apps/web/src/bootstrap.ts`)
- `createArenaController(deps)` wires:
  - `createSnippetCatalog()`
  - `createTypingEngine(initialSnippet)`
  - `createGhostEngine(storage, createReplayCodec(), initialSnippet.id)`
  - `createPiixpalEngine(initialReducedMotion)`
- Translates `ArenaCommand`s into module commands, forwards `TypingEvent`s to `ghost-replay` and `piixpal-core`, and notifies subscribers with an immutable `ArenaSnapshot`.
- `apps/web/src/App.tsx` and all UI components import **only** `@typerun/contracts` and `react`.

## Piixpal Pixel-Grid Overlay
- Renders `12x12` sprite frames onto a `36x36` (3x integer scale) `<canvas>` with `image-rendering: pixelated`.
- Ghost pal skips checkerboard pixels (`(x + y) % 2 === 1`) and renders at reduced alpha for a crisp Bayer-dithered look.
- Overlay wrapper uses `pointer-events: none`; canvas hit-testing checks if the pointer is over a non-zero pixel in `sprite.pixels`.
