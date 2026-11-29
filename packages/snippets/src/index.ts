import type { CodeSnippet, SnippetCatalogPort, SnippetQuery } from "@typerun/contracts";
import { SNIPPET_CATALOG } from "./catalog.js";
import { computeSmartEnterIndent, computeSmartTabIndent } from "./indent.js";

export function createSnippetCatalog(
  snippets: readonly CodeSnippet[] = SNIPPET_CATALOG
): SnippetCatalogPort {
  const byId = new Map(snippets.map((s) => [s.id, s]));

  return {
    list(query?: SnippetQuery): readonly CodeSnippet[] {
      if (!query) {
        return snippets;
      }
      return snippets.filter((s) => {
        if (query.category !== undefined && s.category !== query.category) {
          return false;
        }
        if (query.language !== undefined && s.language !== query.language) {
          return false;
        }
        if (query.variant !== undefined && (s.variant ?? "standard") !== query.variant) {
          return false;
        }
        if (query.difficulty !== undefined && s.difficulty !== query.difficulty) {
          return false;
        }
        return true;
      });
    },
    getById(id: string): CodeSnippet | undefined {
      return byId.get(id);
    },
    computeSmartEnterIndent,
    computeSmartTabIndent
  };
}

export { SNIPPET_CATALOG, computeSmartEnterIndent, computeSmartTabIndent };
