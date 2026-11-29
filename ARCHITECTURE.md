# TypeRun Architecture

TypeRun is a **Code-Snippet Typing Arena with Ghost Racers** and a **Piixpal-inspired retro pixel-art companion**. It is built as a strict, modular `pnpm` workspace where every domain module is isolated behind pure TypeScript contracts.

## 1. Workspace Layout

```text
typerun/
├── packages/
│   ├── contracts/        # Pure TS interfaces, domain events, immutable snapshots (0 runtime logic)
│   ├── snippets/         # Language packs (Rust, Go, TypeScript, Regex) & smart indentation rules
│   ├── typing-engine/    # Zero-latency typing state machine, timestamps, WPM, accuracy, bigram stats
│   ├── ghost-replay/     # Replay recording, PB storage port, URL-hash codec, live +/- delta engine
│   └── piixpal-core/     # 8x8/12x12/16x16 pixel matrices, pal state machine, border-perching math
├── apps/
│   └── web/              # Thin React + Vite shell
│       └── src/
│           └── bootstrap.ts  # SOLE composition root wiring concrete modules via contracts
├── openspec/             # Spec-Driven Development specs, proposals, designs, and tasks
├── prompts/
│   └── README.md         # Ordered Atomic Slice Roadmap
├── Makefile              # `make verify` runs typecheck, lint/boundary checks, tests, and build
└── eslint.config.mjs     # Strict module-boundary & pure-logic enforcement
```

## 2. Strict Module Boundaries & Contract Rules

1. **Contract-Only Shared Kernel (`@typerun/contracts`)**
   - Contains **only** `export interface` and `export type` declarations (pure TypeScript types, commands, domain events, and immutable `readonly` state snapshots).
   - **Zero runtime logic**: no classes, no functions, no constants with runtime values, no side effects, and no dependencies.

2. **No Cross-Module Imports**
   - Pure modules (`snippets`, `typing-engine`, `ghost-replay`, `piixpal-core`) **never** import each other directly.
   - Each module may import **only** from `@typerun/contracts` and its own internal files.
   - Cross-module communication happens exclusively through:
     - **Inbound**: typed commands / pure inputs defined in `@typerun/contracts`.
     - **Outbound**: immutable snapshots (`readonly` data) and typed domain events defined in `@typerun/contracts`.

3. **Zero Framework / DOM Imports in Pure Modules**
   - All `packages/*` modules must have **zero** imports of `react`, `react-dom`, DOM APIs, Canvas APIs, or browser globals (`window`, `document`, `localStorage`, etc.).
   - Timing and persistence dependencies (such as high-resolution clock `() => number` or storage ports) are injected via contract interfaces.
   - Every pure module must have comprehensive Vitest unit tests running in Node.

4. **Single Composition Root (`apps/web/src/bootstrap.ts`)**
   - `apps/web/src/bootstrap.ts` is the **only** file permitted to import concrete implementations from `@typerun/snippets`, `@typerun/typing-engine`, `@typerun/ghost-replay`, and `@typerun/piixpal-core`.
   - All UI components, hooks, and views under `apps/web/src/**` may import **only** from `@typerun/contracts` (plus React/UI utilities) and interact with the arena through the wired `ArenaController` / snapshot & event contracts.

5. **Automated Enforcement (`make verify`)**
   - **TypeScript Project References**: each `packages/<name>/tsconfig.json` lists only `../contracts` in `references`. Cross-module imports fail `tsc -b`.
   - **ESLint Boundary Rules**: `eslint.config.mjs` uses `no-restricted-imports` and `no-restricted-globals` to block cross-package imports, browser globals in `packages/*`, and concrete module imports outside `apps/web/src/bootstrap.ts`.

## 3. Data Flow

```text
[Keyboard / UI Event]
        │
        ▼ (Inbound Command)
[apps/web UI] ──(contracts)──► [bootstrap.ts Composition Root]
                                  │
        ┌─────────────────────────┼─────────────────────────┐
        ▼                         ▼                         ▼
[typing-engine]           [ghost-replay]            [piixpal-core]
  │  ▲                      │  ▲                      │  ▲
  │  │ (Snippet/Indent      │  │ (Keystroke Events     │  │ (Progress %, Typo,
  │  │  via contracts)      │  │  & Playback Tick)     │  │  Complete, ReducedMotion)
  ▼  │                      ▼  │                      ▼  │
[TypingSnapshot]       [GhostSnapshot]          [PiixpalSnapshot]
  & DomainEvents         (live +/- delta)        (sprite grid & perch coords)
        │                         │                         │
        └─────────────────────────┼─────────────────────────┘
                                  ▼ (Immutable ArenaSnapshot)
                         [apps/web Thin Renderer]
```

- **Keystroke Path (Zero-Latency)**:
  1. Keydown in `apps/web` captures `performance.now()` (or injected clock) and dispatches a `TypingCommand` (`type_char`, `backspace`, `tab`, `enter`, `reset`) to the wired controller.
  2. `typing-engine` synchronously advances its immutable cursor/error state, updates net/raw WPM, accuracy %, and per-key/bigram latency stats, and emits `TypingEvent`s (`keystroke`, `typo`, `completed`).
  3. `bootstrap.ts` forwards relevant `TypingEvent`s to `ghost-replay` (recording frames & computing live `+/-` delta against the active ghost) and `piixpal-core` (transitioning pal mood: `idle` → `sprint`, `stumble` on typo, `celebrate` on completion, plus border-perch X% progress).
  4. `apps/web` renders the resulting immutable snapshots on the next frame, with the Piixpal overlay using `pointer-events: none` (except active sprite hit-pixels) and crisp integer-grid pixel rendering.
