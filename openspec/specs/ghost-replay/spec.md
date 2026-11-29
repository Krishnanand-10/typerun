# ghost-replay Specification

## Purpose
TBD - created by archiving change ghost-replay-and-share. Update Purpose after archive.

## Requirements

### Requirement: Ghost Replay Recording & Personal Best Persistence
The `@typerun/ghost-replay` module SHALL record `ReplayFrame`s during typing runs and save a new Personal Best via `ReplayStoragePort` when a completed run achieves a higher `netWpm` (or shorter `durationMs` on tie, or no prior PB exists).

#### Scenario: New personal best replaces slower run
- **WHEN** a run completes with higher `netWpm` than the stored personal best
- **THEN** `ReplayStoragePort.savePersonalBest` is called with the new replay and `shareUrlHash` is updated

### Requirement: URL-Hash Replay Sharing & Live Delta
The `@typerun/ghost-replay` module SHALL encode replays into `#ghost=...` URL hashes, decode valid hashes while rejecting malformed ones, and compute live `+/-` progress and time deltas.

#### Scenario: Round-trip URL-hash encoding and decoding
- **WHEN** `encodeToHash` is followed by `decodeFromHash`
- **THEN** the decoded `GhostReplay` matches the original replay fields and frames

#### Scenario: Live delta calculation while racing
- **WHEN** `tick_playback` is dispatched mid-run with an active ghost
- **THEN** `delta.ghostProgressPercent`, `delta.progressDeltaPercent`, and `delta.timeDeltaMs` reflect the player's lead or deficit
