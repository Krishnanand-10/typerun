export type SnippetCategory = "code" | "text";

export type SnippetLanguage =
  | "rust"
  | "go"
  | "typescript"
  | "regex"
  | "physics"
  | "chemistry"
  | "biology"
  | "science"
  | "prose"
  | "quotes";

export type ThemeMode =
  | "dark"
  | "light"
  | "dracula"
  | "nord"
  | "gruvbox"
  | "tokyo-night"
  | "catppuccin"
  | "amber-crt"
  | "phosphor-crt";

export interface RetroFxSettings {
  readonly scanlines: boolean;
  readonly dither: boolean;
  readonly reducedMotion: boolean;
}

export interface ClockPort {
  now(): number;
}

export type Unsubscribe = () => void;
