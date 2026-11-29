# Proposal: Science Paragraphs, Auto-Next Rotation & 1-Min Timed Mode

## Why
Users want longer, 10–12 line normal-text paragraphs about Physics, Chemistry, Biology, and general Science that automatically rotate to a new paragraph after completion, plus a dedicated **1 MIN** timed mode with paragraphs sized to be typable in one minute.

## What Changes
- Extend `SnippetLanguage` in `@typerun/contracts` with `"physics" | "chemistry" | "biology" | "science"`.
- Add `timeLimitMs: number | null` and `remainingMs: number | null` to `TypingSnapshot`, plus `set_time_limit` command in `TypingCommand`.
- Add `timed1Min: boolean` to `ArenaSnapshot` and `toggle_1min_mode` / `next_snippet` to `ArenaCommand`.
- Add curated 10–12 line (~500–650 char) Physics, Chemistry, Biology, and Science paragraphs to `@typerun/snippets`.
- Implement 60-second countdown & auto-completion in `@typerun/typing-engine`.
- Wire **1 MIN** mode toggle, countdown HUD, and continuous paragraph rotation in `apps/web`.
