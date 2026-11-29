import { describe, expect, it } from "vitest";
import { createSnippetCatalog } from "./index.js";

describe("createSnippetCatalog", () => {
  const catalog = createSnippetCatalog();

  it("provides at least two snippets for every supported language and separates code vs text", () => {
    for (const lang of [
      "rust",
      "go",
      "typescript",
      "regex",
      "physics",
      "chemistry",
      "biology",
      "science",
      "prose",
      "quotes"
    ] as const) {
      const items = catalog.list({ language: lang });
      expect(items.length).toBeGreaterThanOrEqual(2);
      expect(items.every((s) => s.language === lang)).toBe(true);
    }

    const codeItems = catalog.list({ category: "code" });
    const textItems = catalog.list({ category: "text" });
    expect(codeItems.every((s) => s.category === "code")).toBe(true);
    expect(textItems.every((s) => s.category === "text")).toBe(true);
    expect(textItems.length).toBeGreaterThanOrEqual(12);
  });

  it("sizes science paragraphs to 10-12 lines (~500-700 chars) typable in one minute", () => {
    for (const lang of ["physics", "chemistry", "biology", "science"] as const) {
      const items = catalog.list({ language: lang });
      for (const item of items) {
        expect(item.category).toBe("text");
        expect(item.code.length).toBeGreaterThanOrEqual(480);
        expect(item.code.length).toBeLessThanOrEqual(720);
      }
    }
  });

  it("filters by language and difficulty", () => {
    const easyGo = catalog.list({ language: "go", difficulty: "easy" });
    expect(easyGo.length).toBeGreaterThan(0);
    expect(easyGo.every((s) => s.language === "go" && s.difficulty === "easy")).toBe(true);
  });

  it("looks up snippets by id and returns undefined for unknown ids", () => {
    const rust = catalog.getById("rust-binary-search");
    expect(rust?.title).toBe("Rust Binary Search");
    expect(catalog.getById("does-not-exist")).toBeUndefined();
  });

  it("computes smart Enter indentation at newline boundaries", () => {
    const code = "fn main() {\n    let x = 1;\n}";
    const res = catalog.computeSmartEnterIndent(code, 11, { style: "spaces", width: 4 });
    expect(res.insertedText).toBe("\n    ");
    expect(res.cursorAdvance).toBe(5);
  });

  it("falls back to current line indentation when Enter is pressed mid-line", () => {
    const code = "    let x = 1;\n    let y = 2;";
    const res = catalog.computeSmartEnterIndent(code, 7, { style: "spaces", width: 4 });
    expect(res.insertedText).toBe("\n    ");
    expect(res.cursorAdvance).toBe(5);
  });

  it("computes smart Tab indentation for spaces and tabs", () => {
    const spaceCode = "fn a() {\n    return;\n}";
    const spaceRes = catalog.computeSmartTabIndent(spaceCode, 9, { style: "spaces", width: 2 });
    expect(spaceRes.insertedText).toBe("  ");
    expect(spaceRes.cursorAdvance).toBe(2);

    const tabCode = "func a() {\n\treturn\n}";
    const tabRes = catalog.computeSmartTabIndent(tabCode, 11, { style: "tab", width: 4 });
    expect(tabRes.insertedText).toBe("\t");
    expect(tabRes.cursorAdvance).toBe(1);
  });
});
