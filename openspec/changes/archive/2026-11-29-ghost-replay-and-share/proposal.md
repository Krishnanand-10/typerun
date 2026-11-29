# Proposal: Ghost Replay & URL-Hash Sharing

## Why
Players need to race against their Personal Best ghost or a friend's shared replay via URL hash, seeing live `+/-` progress and time deltas without any coupling to DOM or `localStorage`.

## What Changes
- Add `@typerun/ghost-replay` (`packages/ghost-replay`) implementing `GhostEnginePort` and `ReplayCodecPort` from `@typerun/contracts`.
- Record timestamped `ReplayFrame`s during runs and update Personal Best via injected `ReplayStoragePort`.
- Encode/decode compact URL-hash replays (`#ghost=...`) using pure base64url + JSON/compact frame encoding (zero browser globals).
- Interpolate ghost progress and compute live `+/-` progress and time delta.
- Add Vitest unit tests.

## Out of Scope
- `localStorage` or `window.location.hash` browser adapters (handled in `apps/web/src/bootstrap.ts`).
