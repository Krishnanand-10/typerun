import type { SnippetCategory, SnippetLanguage } from "./common.js";

export type IndentStyle = "spaces" | "tab";

export interface IndentConfig {
  readonly style: IndentStyle;
  readonly width: number;
}

export type SnippetVariant = "standard" | "timed1min";

export interface CodeSnippet {
  readonly id: string;
  readonly title: string;
  readonly category: SnippetCategory;
  readonly language: SnippetLanguage;
  readonly variant?: SnippetVariant;
  readonly difficulty: "easy" | "medium" | "hard";
  readonly code: string;
  readonly indent: IndentConfig;
  readonly tags: readonly string[];
}

export interface SnippetQuery {
  readonly category?: SnippetCategory;
  readonly language?: SnippetLanguage;
  readonly variant?: SnippetVariant;
  readonly difficulty?: CodeSnippet["difficulty"];
}

export interface SmartIndentResult {
  readonly insertedText: string;
  readonly cursorAdvance: number;
}

export interface SnippetCatalogPort {
  list(query?: SnippetQuery): readonly CodeSnippet[];
  getById(id: string): CodeSnippet | undefined;
  computeSmartEnterIndent(code: string, cursorIndex: number, config: IndentConfig): SmartIndentResult;
  computeSmartTabIndent(code: string, cursorIndex: number, config: IndentConfig): SmartIndentResult;
}
