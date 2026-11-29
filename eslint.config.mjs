import js from "@eslint/js";
import tseslint from "typescript-eslint";

const BROWSER_DOM_GLOBALS = [
  { name: "window", message: "Pure modules must not access DOM globals." },
  { name: "document", message: "Pure modules must not access DOM globals." },
  { name: "navigator", message: "Pure modules must not access browser globals." },
  { name: "localStorage", message: "Pure modules must use ReplayStoragePort instead of localStorage." },
  { name: "sessionStorage", message: "Pure modules must not access sessionStorage." },
  { name: "HTMLElement", message: "Pure modules must not reference DOM types." },
  { name: "CanvasRenderingContext2D", message: "Pure modules must not reference Canvas APIs." }
];

const CONCRETE_MODULE_PACKAGES = [
  "@typerun/snippets",
  "@typerun/typing-engine",
  "@typerun/ghost-replay",
  "@typerun/piixpal-core"
];

export default tseslint.config(
  {
    ignores: ["**/dist/**", "**/node_modules/**", "**/*.js", "**/*.mjs"]
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["packages/contracts/**/*.ts"],
    rules: {
      "no-restricted-globals": ["error", ...BROWSER_DOM_GLOBALS],
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@typerun/*", "react", "react-dom", "../../*"],
              message: "packages/contracts must remain zero-dependency pure TypeScript contracts."
            }
          ]
        }
      ]
    }
  },
  {
    files: ["packages/!(contracts)/**/*.ts"],
    rules: {
      "no-restricted-globals": ["error", ...BROWSER_DOM_GLOBALS],
      "no-restricted-imports": [
        "error",
        {
          paths: [
            ...CONCRETE_MODULE_PACKAGES.map((name) => ({
              name,
              message: "Cross-module imports are forbidden. Communicate only via @typerun/contracts."
            })),
            { name: "react", message: "Pure logic modules must not import React." },
            { name: "react-dom", message: "Pure logic modules must not import React DOM." }
          ],
          patterns: [
            {
              group: ["../../*", "../../packages/*", "@typerun/!(contracts)*"],
              message: "Modules may only import @typerun/contracts and their own internals."
            }
          ]
        }
      ]
    }
  },
  {
    files: ["apps/web/src/**/*.{ts,tsx}"],
    ignores: ["apps/web/src/bootstrap.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: CONCRETE_MODULE_PACKAGES.map((name) => ({
            name,
            message:
              "UI modules must import only @typerun/contracts. Concrete modules may only be wired in apps/web/src/bootstrap.ts."
          })),
          patterns: [
            {
              group: ["**/packages/!(contracts)/**"],
              message: "Only apps/web/src/bootstrap.ts may import concrete packages."
            }
          ]
        }
      ]
    }
  }
);
