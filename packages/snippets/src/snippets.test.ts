import { describe, expect, it } from "vitest";
import { createSnippetCatalog } from "./index.js";

describe("createSnippetCatalog", () => {
  const catalog = createSnippetCatalog();

  it("provides at least two snippets for every supported language and separates code vs text", () => {
    for (const lang of ["rust", "go", "typescript", "regex", "prose", "quotes"] as const) {
      const items = catalog.list({ language: lang });
      expect(items.length).toBeGreaterThanOrEqual(2);
      expect(items.every((s) => s.language === lang)).toBe(true);
    }

    const codeItems = catalog.list({ category: "code" });
    const textItems = catalog.list({ category: "text" });
    expect(codeItems.every((s) => s.category === "code")).toBe(true);
    expect(textItems.every((s) => s.category === "text")).toBe(true);
    expect(textItems.length).toBeGreaterThanOrEqual(10);
  });

  it("keeps standard science paragraphs longer than 1-minute timed paragraphs", () => {
    const standardScience = catalog
      .list({ category: "text", variant: "standard" })
      .filter((s) =>
        s.tags.some((t) => ["physics", "chemistry", "biology", "science"].includes(t))
      );
    const timed = catalog.list({ category: "text", variant: "timed1min" });

    expect(standardScience.length).toBeGreaterThanOrEqual(4);
    expect(timed.length).toBeGreaterThanOrEqual(4);

    for (const item of standardScience) {
      expect(item.code.length).toBeGreaterThanOrEqual(800);
    }
    for (const item of timed) {
      expect(item.code.length).toBeGreaterThanOrEqual(450);
      expect(item.code.length).toBeLessThanOrEqual(650);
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
