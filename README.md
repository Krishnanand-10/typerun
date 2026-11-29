# TypeRun

A zero-latency **Code & Text Typing Arena** with **Ghost Racers**, **1-Minute Timed Mode**, and a **Piixpal-inspired** retro pixel-art companion.

## Features

- **Code & Text Modes**:
  - **CODE**: Curated **Rust**, **Go**, **TypeScript**, and **Regex** snippets with smart `Tab` and `Enter` indentation.
  - **TEXT**: Long-form science & prose paragraphs (physics, chemistry, biology, geology, and essays) that rotate on `RESET [ESC]` or completion.
  - **1 MIN Mode**: Dedicated 60-second timed mode with a live countdown timer and paragraphs sized to be typable in one minute.
- **Zero-Latency Typing Engine**:
  - Per-keystroke `performance.now()` timestamps, **Net WPM**, **Raw WPM**, **Accuracy %**, and **Slowest Keys & Bigrams** latency analytics.
- **Ghost Racer & URL-Hash Sharing**:
  - Automatically saves your **Personal Best** per snippet and races a translucent, Bayer-dithered ghost pal alongside you with a live **VS BEST PACE** (`AHEAD` / `BEHIND`) indicator.
  - Share any run via compact `#ghost=...` URL hashes so friends can race your exact replay.
- **Piixpal Retro Companion & Themes**:
  - Custom 12×12 integer pixel-matrix sprites (`idle`, `nap`, `walk`, `sprint`, `stumble`, `celebrate`) perched on the code card's top border.
  - Non-blocking `pointer-events: none` overlay with active-pixel hover/click inspection and `prefers-reduced-motion` (`CALM`) support.
  - 9 web-referenced themes: **Piixpal Dark**, **Piixpal Paper**, **Dracula**, **Nord**, **Gruvbox**, **Tokyo Night**, **Catppuccin**, **Amber CRT**, and **Phosphor CRT**, plus optional **CRT** scanline and **DITHER** toggles.

## Architecture

TypeRun is structured as a strict `pnpm` workspace with contract-only module isolation (see [ARCHITECTURE.md](ARCHITECTURE.md)):

- `packages/contracts`: Pure TypeScript interfaces, domain events, and immutable snapshots (zero runtime logic).
- `packages/snippets`: Multi-language code & text catalog and smart indentation rules.
- `packages/typing-engine`: Deterministic typing state machine and key/bigram latency analytics.
- `packages/ghost-replay`: Replay frame recorder, PB storage port, URL-hash codec, and live pace delta engine.
- `packages/piixpal-core`: Integer pixel-matrix sprites and companion mood state machine.
- `apps/web`: Thin React + Vite shell wired solely through `apps/web/src/bootstrap.ts`.

## Development

```bash
# Install dependencies
pnpm install

# Run the web app locally
pnpm --filter @typerun/web dev

# Run full verification (typecheck, ESLint boundary checks, Vitest unit tests, build)
make verify
```
