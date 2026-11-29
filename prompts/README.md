# TypeRun — Ordered Atomic Slice Roadmap

Each slice is modeled as an **OpenSpec change** (`openspec/changes/<change-id>/` with `proposal.md`, `specs/`, `design.md`, and `tasks.md`) before implementation, verified with `make verify`, and committed feature-wise.

---

## Slice 0: Architecture & Bedrock (Current)
- **Scope**: `pnpm` workspace, `openspec/` setup, `ARCHITECTURE.md`, `packages/contracts` (pure TS types/events/snapshots), ESLint + TS module isolation rules, `Makefile` (`make verify`).
- **Verification**: `make verify` passes on empty-runtime bedrock.

---

## Slice 1: `snippets-catalog-and-indent` (`packages/snippets`)
- **OpenSpec Change**: `snippets-catalog-and-indent`
- **Scope**:
  - Implement `SnippetCatalogPort` with curated snippets for **Rust**, **Go**, **TypeScript**, and **Regex**.
  - Implement `computeSmartEnterIndent` and `computeSmartTabIndent` using the target snippet's indentation rules.
  - Zero DOM/React imports; depends only on `@typerun/contracts`.
- **Tests**: Vitest unit tests covering language/difficulty filtering, lookup, smart Enter indentation (matching leading whitespace / block openers), and smart Tab alignment.

---

## Slice 2: `typing-engine-core` (`packages/typing-engine`)
- **OpenSpec Change**: `typing-engine-core`
- **Scope**:
  - Implement `TypingEnginePort` as a deterministic, zero-latency state machine.
  - Track per-keystroke timestamps, char states (`pending` | `correct` | `incorrect`), net/raw WPM, accuracy %, progress %, and slowest-key / slowest-bigram latency analytics.
  - Emit typed `TypingEvent`s (`session_started`, `keystroke_accepted`, `typo_recorded`, `session_completed`, `session_reset`).
  - Zero DOM/React imports; depends only on `@typerun/contracts`.
- **Tests**: Vitest unit tests for keystroke accuracy, backspace recovery, smart Enter/Tab insertion, WPM math, and key/bigram latency aggregation.

---

## Slice 3: `ghost-replay-and-share` (`packages/ghost-replay`)
- **OpenSpec Change**: `ghost-replay-and-share`
- **Scope**:
  - Implement `GhostEnginePort` and `ReplayCodecPort`.
  - Record timestamped `ReplayFrame`s during runs, persist/load Personal Best via injected `ReplayStoragePort`, and encode/decode shareable URL-hash replays (`#ghost=...`).
  - Compute live `GhostDelta` (`+/-` progress % and time delta ms) by interpolating ghost frames at current elapsed time.
  - Zero DOM/React imports; depends only on `@typerun/contracts`.
- **Tests**: Vitest unit tests for frame recording, PB replacement rules, URL-hash round-trip & malformed-hash rejection, and delta interpolation.

---

## Slice 4: `piixpal-companion-core` (`packages/piixpal-core`)
- **OpenSpec Change**: `piixpal-companion-core`
- **Scope**:
  - Implement `PiixpalPort` with custom 12x12 integer pixel-matrix sprites (`idle`, `nap`, `walk`, `sprint`, `stumble`, `celebrate`).
  - Drive mood transitions from typing speed, typos (`stumble`), completion (`celebrate`), and inactivity (`nap`).
  - Support ghost pal state (`dithered: true`) and `prefers-reduced-motion` (calm/seated).
  - Zero DOM/Canvas/React imports; depends only on `@typerun/contracts`.
- **Tests**: Vitest unit tests for mood state transitions, frame cycling, stumble recovery, ghost dither flags, and reduced-motion behavior.

---

## Slice 5: `web-shell-and-arena-ui` (`apps/web`)
- **OpenSpec Change**: `web-shell-and-arena-ui`
- **Scope**:
  - Scaffold `apps/web` (Vite + React) with `apps/web/src/bootstrap.ts` as the **sole** composition root wiring all modules, `performance.now()` clock, `localStorage` storage adapter, and URL-hash adapter.
  - Implement Piixpal-inspired high-contrast retro UI (`#0b0b0c` dark / `#f4f4f0` light, 1px–2px solid borders, monospace + pixel display font, CRT scanlines & Bayer-dither toggle).
  - Implement integer-grid pixel sprite canvas overlay (`image-rendering: pixelated`, `pointer-events: none` except active sprite pixels) perching on the top border of the code card for both player pal and translucent/dithered ghost pal.
  - Render live `+/-` ghost delta, WPM/accuracy HUD, slowest-key/bigram analytics panel, and shareable ghost URL copy action.
- **Tests**: Composition-root integration tests in Vitest verifying end-to-end command → snapshot flow across all wired modules, plus `make verify` full build/lint/typecheck/test pass.
