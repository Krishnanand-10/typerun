# Proposal: Code/Text Mode Separation & Web-Referenced Themes

## Why
Typing practice should support both programming code snippets and normal prose/text passages as clearly separated modes, and offer popular developer/retro-terminal color themes referenced from the web.

## What Changes
- Extend `packages/contracts` with `SnippetCategory` (`"code" | "text"`), text languages (`"prose" | "quotes"`), and expanded `ThemeMode` (`"dark" | "light" | "dracula" | "nord" | "gruvbox" | "tokyo-night" | "catppuccin" | "amber-crt" | "phosphor-crt"`).
- Add curated normal text snippets (`prose` and `quotes`) to `packages/snippets` and support `category` filtering.
- Update `apps/web/src/bootstrap.ts` and UI to separate **CODE** and **TEXT** modes cleanly and provide a theme switcher with authentic web-referenced palettes + matching Piixpal sprite colors.
- Add unit & integration tests and verify with `make verify`.
