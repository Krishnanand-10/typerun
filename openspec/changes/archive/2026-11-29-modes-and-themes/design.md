# Design: Modes & Web-Referenced Themes

## Mode Separation (`"code" | "text"`)
- `CodeSnippet.category` classifies every item as `"code"` (`rust`, `go`, `typescript`, `regex`) or `"text"` (`prose`, `quotes`).
- `ArenaController` tracks `activeCategory` and switches seamlessly between Code and Text tracks via `select_category`.

## Themes
- `ThemeMode` supports 9 palettes (`dark`, `light`, `dracula`, `nord`, `gruvbox`, `tokyo-night`, `catppuccin`, `amber-crt`, `phosphor-crt`) using CSS custom properties on `[data-theme="..."]` in `apps/web/src/styles.css` and matching pixel-art pal palettes in `PiixpalOverlay.tsx`.
