# Proposal: Typing Engine Core

## Why
TypeRun needs a deterministic, zero-latency typing state machine that tracks per-character correctness, high-resolution keystroke timestamps, net/raw WPM, accuracy %, and slowest-key / slowest-bigram latency analytics.

## What Changes
- Add `@typerun/typing-engine` (`packages/typing-engine`) implementing `TypingEnginePort` from `@typerun/contracts`.
- Support `load_snippet`, `type_char`, `backspace`, `smart_enter`, `smart_tab`, `tick`, and `reset` commands.
- Emit typed `TypingEvent`s (`session_started`, `keystroke_accepted`, `typo_recorded`, `session_completed`, `session_reset`).
- Compute net WPM, raw WPM, accuracy %, progress %, and top slowest keys and bigrams.
- Add comprehensive Vitest unit tests.

## Out of Scope
- Snippet catalog storage, ghost replay recording/delta, piixpal animation, and DOM/React UI.
