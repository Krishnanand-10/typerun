import type { CodeSnippet } from "./snippets.js";

export type CharState = "pending" | "correct" | "incorrect";

export type TypingSessionStatus = "idle" | "running" | "completed";

export interface KeystrokeRecord {
  readonly index: number;
  readonly expected: string;
  readonly actual: string;
  readonly correct: boolean;
  readonly timestampMs: number;
  readonly deltaMs: number;
}

export interface KeyLatencyStat {
  readonly key: string;
  readonly count: number;
  readonly avgMs: number;
  readonly maxMs: number;
}

export interface BigramLatencyStat {
  readonly bigram: string;
  readonly count: number;
  readonly avgMs: number;
  readonly maxMs: number;
}

export interface TypingMetrics {
  readonly netWpm: number;
  readonly rawWpm: number;
  readonly accuracyPercent: number;
  readonly elapsedMs: number;
  readonly progressPercent: number;
  readonly totalKeystrokes: number;
  readonly errorCount: number;
  readonly activeErrors: number;
  readonly slowestKeys: readonly KeyLatencyStat[];
  readonly slowestBigrams: readonly BigramLatencyStat[];
}

export interface TypingSnapshot {
  readonly snippetId: string;
  readonly code: string;
  readonly cursorIndex: number;
  readonly status: TypingSessionStatus;
  readonly charStates: readonly CharState[];
  readonly metrics: TypingMetrics;
  readonly startTimestampMs: number | null;
  readonly endTimestampMs: number | null;
  readonly timeLimitMs: number | null;
  readonly remainingMs: number | null;
}

export type TypingCommand =
  | { readonly type: "load_snippet"; readonly snippet: CodeSnippet }
  | { readonly type: "set_time_limit"; readonly timeLimitMs: number | null }
  | { readonly type: "type_char"; readonly char: string; readonly timestampMs: number }
  | { readonly type: "backspace"; readonly timestampMs: number }
  | { readonly type: "smart_enter"; readonly insertedText: string; readonly timestampMs: number }
  | { readonly type: "smart_tab"; readonly insertedText: string; readonly timestampMs: number }
  | { readonly type: "tick"; readonly timestampMs: number }
  | { readonly type: "reset" };

export type TypingEvent =
  | { readonly type: "session_started"; readonly snippetId: string; readonly timestampMs: number }
  | {
      readonly type: "keystroke_accepted";
      readonly cursorIndex: number;
      readonly progressPercent: number;
      readonly timestampMs: number;
      readonly netWpm: number;
    }
  | {
      readonly type: "typo_recorded";
      readonly cursorIndex: number;
      readonly expected: string;
      readonly actual: string;
      readonly timestampMs: number;
    }
  | {
      readonly type: "session_completed";
      readonly snippetId: string;
      readonly metrics: TypingMetrics;
      readonly timestampMs: number;
    }
  | { readonly type: "session_reset"; readonly snippetId: string };

export interface TypingEngineResult {
  readonly snapshot: TypingSnapshot;
  readonly events: readonly TypingEvent[];
}

export interface TypingEnginePort {
  getSnapshot(): TypingSnapshot;
  dispatch(command: TypingCommand): TypingEngineResult;
}
