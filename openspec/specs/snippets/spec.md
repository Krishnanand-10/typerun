# snippets Specification

## Purpose
TBD - created by archiving change snippets-catalog-and-indent. Update Purpose after archive.

## Requirements

### Requirement: Curated Multi-Language Snippet Catalog
The `@typerun/snippets` module SHALL implement `SnippetCatalogPort` with at least two curated snippets for each supported language (`rust`, `go`, `typescript`, `regex`), supporting filtering by language and difficulty and lookup by `id`.

#### Scenario: Filter snippets by language
- **WHEN** `list({ language: "rust" })` is called
- **THEN** only snippets with `language === "rust"` are returned

#### Scenario: Lookup snippet by ID
- **WHEN** `getById(id)` is called with a valid snippet ID
- **THEN** the matching `CodeSnippet` is returned, or `undefined` if not found

### Requirement: Smart Enter & Tab Indentation
The `@typerun/snippets` module SHALL compute smart `Enter` and `Tab` insertions relative to the target snippet and `IndentConfig`.

#### Scenario: Smart Enter at newline with indented next line
- **WHEN** `computeSmartEnterIndent` is called with `cursorIndex` pointing at `\n` followed by 4 spaces
- **THEN** `insertedText` is `"\n    "` and `cursorAdvance` is `5`

#### Scenario: Smart Tab at leading spaces
- **WHEN** `computeSmartTabIndent` is called with `cursorIndex` pointing at 4 spaces and `IndentConfig { style: "spaces", width: 2 }`
- **THEN** `insertedText` is `"  "` and `cursorAdvance` is `2`
