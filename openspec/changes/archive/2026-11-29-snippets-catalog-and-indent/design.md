# Design: `@typerun/snippets`

## Module Isolation
- Depends exclusively on `@typerun/contracts`.
- Zero DOM, React, or browser-global usage.

## Smart Indentation Rules
1. **`computeSmartEnterIndent(code, cursorIndex, config)`**:
   - Inspects the target `code` starting at `cursorIndex`.
   - If `code[cursorIndex] === "\n"`, consumes `"\n"` plus any immediately following leading whitespace (`" "` or `"\t"`) on the next line of the target snippet so pressing `Enter` at line boundaries lands cleanly on the first non-whitespace character (or end of blank line).
   - If `code[cursorIndex]` is NOT `"\n"`, falls back to inserting `"\n"` + current line's leading indentation (or `"\n"` if none) so the typing engine can treat it as a normal character mismatch if typed early.
2. **`computeSmartTabIndent(code, cursorIndex, config)`**:
   - If the upcoming characters in `code` at `cursorIndex` match indentation whitespace (`" ".repeat(width)` or `"\t"`), advances across up to one indent unit (`config.width` spaces or `"\t"`) matching the target code.
   - Otherwise inserts one configured indent unit (`"\t"` for `"tab"`, `" ".repeat(config.width)` for `"spaces"`).
