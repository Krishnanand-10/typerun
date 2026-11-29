import type {
  RetroFxSettings,
  SnippetCategory,
  SnippetLanguage,
  ThemeMode,
  Unsubscribe
} from "./common.js";
import type { GhostSnapshot } from "./ghost.js";
import type { PiixpalSnapshot } from "./piixpal.js";
import type { CodeSnippet } from "./snippets.js";
import type { TypingSnapshot } from "./typing.js";

export interface ArenaSnapshot {
  readonly activeCategory: SnippetCategory;
  readonly timed1Min: boolean;
  readonly snippets: readonly CodeSnippet[];
  readonly activeSnippet: CodeSnippet;
  readonly typing: TypingSnapshot;
  readonly ghost: GhostSnapshot;
  readonly piixpal: PiixpalSnapshot;
  readonly theme: ThemeMode;
  readonly retroFx: RetroFxSettings;
}

export type ArenaCommand =
  | { readonly type: "select_category"; readonly category: SnippetCategory }
  | { readonly type: "select_language"; readonly language: SnippetLanguage }
  | { readonly type: "select_snippet"; readonly snippetId: string }
  | { readonly type: "next_snippet" }
  | { readonly type: "toggle_1min_mode" }
  | { readonly type: "key_char"; readonly char: string }
  | { readonly type: "key_backspace" }
  | { readonly type: "key_enter" }
  | { readonly type: "key_tab" }
  | { readonly type: "reset_run" }
  | { readonly type: "import_ghost_hash"; readonly hash: string }
  | { readonly type: "set_theme"; readonly theme: ThemeMode }
  | { readonly type: "set_retro_fx"; readonly patch: Partial<RetroFxSettings> }
  | { readonly type: "tick" };

export interface ArenaController {
  getSnapshot(): ArenaSnapshot;
  dispatch(command: ArenaCommand): void;
  subscribe(listener: (snapshot: ArenaSnapshot) => void): Unsubscribe;
  dispose(): void;
}
