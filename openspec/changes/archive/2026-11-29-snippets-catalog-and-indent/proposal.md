# Proposal: Snippets Catalog & Smart Indentation

## Why
TypeRun needs curated, idiomatic code snippets across Rust, Go, TypeScript, and Regex, plus smart `Enter` and `Tab` indentation calculation so typing real code feels responsive and accurate without manual space-counting.

## What Changes
- Add `@typerun/snippets` (`packages/snippets`) implementing `SnippetCatalogPort` from `@typerun/contracts`.
- Provide curated snippets for `rust`, `go`, `typescript`, and `regex` across `easy`, `medium`, and `hard` difficulties.
- Implement `computeSmartEnterIndent` and `computeSmartTabIndent` using target code context and `IndentConfig`.
- Add Vitest unit tests covering catalog queries, lookup, and smart indentation edge cases.

## Out of Scope
- Typing state machine, WPM metrics, ghost replay, and UI rendering.
