# modes-and-themes Specification

## Purpose
TBD - created by archiving change modes-and-themes. Update Purpose after archive.

## Requirements

### Requirement: Code vs Normal Text Mode Separation
The typing arena SHALL separate programming code snippets (`"code"`) from normal text passages (`"text"`), providing curated `prose` and `quotes` snippets alongside `rust`, `go`, `typescript`, and `regex`.

#### Scenario: Filter snippets by category
- **WHEN** `catalog.list({ category: "text" })` is called
- **THEN** only normal text snippets (`prose` or `quotes`) are returned

#### Scenario: Switch between Code and Text modes in ArenaController
- **WHEN** `select_category("text")` is dispatched
- **THEN** `activeCategory` becomes `"text"` and `activeSnippet.category` is `"text"`

### Requirement: Multi-Theme Support
The arena SHALL support switching among 9 web-referenced color themes (`dark`, `light`, `dracula`, `nord`, `gruvbox`, `tokyo-night`, `catppuccin`, `amber-crt`, `phosphor-crt`).

#### Scenario: Apply web-referenced theme
- **WHEN** `set_theme("dracula")` is dispatched
- **THEN** `snapshot.theme` becomes `"dracula"`
