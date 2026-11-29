import type { IndentConfig, SmartIndentResult } from "@typerun/contracts";

function leadingWhitespace(line: string): string {
  let idx = 0;
  while (idx < line.length && (line[idx] === " " || line[idx] === "\t")) {
    idx += 1;
  }
  return line.slice(0, idx);
}

function currentLineIndent(code: string, cursorIndex: number): string {
  const clamped = Math.max(0, Math.min(cursorIndex, code.length));
  const lineStart = code.lastIndexOf("\n", clamped - 1) + 1;
  return leadingWhitespace(code.slice(lineStart, clamped));
}

export function computeSmartEnterIndent(
  code: string,
  cursorIndex: number
): SmartIndentResult {
  if (cursorIndex >= 0 && cursorIndex < code.length && code[cursorIndex] === "\n") {
    let end = cursorIndex + 1;
    while (end < code.length && (code[end] === " " || code[end] === "\t")) {
      end += 1;
    }
    const insertedText = code.slice(cursorIndex, end);
    return {
      insertedText,
      cursorAdvance: insertedText.length
    };
  }

  const fallback = `\n${currentLineIndent(code, cursorIndex)}`;
  return {
    insertedText: fallback,
    cursorAdvance: fallback.length
  };
}

export function computeSmartTabIndent(
  code: string,
  cursorIndex: number,
  config: IndentConfig
): SmartIndentResult {
  const unit = config.style === "tab" ? "\t" : " ".repeat(Math.max(1, config.width));

  if (cursorIndex >= 0 && cursorIndex < code.length) {
    if (code.startsWith(unit, cursorIndex)) {
      return {
        insertedText: unit,
        cursorAdvance: unit.length
      };
    }

    // Consume any partial run of spaces/tabs up to one indent width if aligned with target
    let spaces = 0;
    const maxLen = config.style === "tab" ? 1 : Math.max(1, config.width);
    while (
      cursorIndex + spaces < code.length &&
      spaces < maxLen &&
      (code[cursorIndex + spaces] === " " || code[cursorIndex + spaces] === "\t")
    ) {
      spaces += 1;
    }
    if (spaces > 0) {
      const insertedText = code.slice(cursorIndex, cursorIndex + spaces);
      return {
        insertedText,
        cursorAdvance: insertedText.length
      };
    }
  }

  return {
    insertedText: unit,
    cursorAdvance: unit.length
  };
}
