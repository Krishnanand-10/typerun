export type SnippetLanguage = "rust" | "go" | "typescript" | "regex";

export type ThemeMode = "dark" | "light";

export interface RetroFxSettings {
  readonly scanlines: boolean;
  readonly dither: boolean;
  readonly reducedMotion: boolean;
}

export interface ClockPort {
  now(): number;
}

export type Unsubscribe = () => void;
