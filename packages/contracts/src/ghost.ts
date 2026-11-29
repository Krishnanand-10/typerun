export interface ReplayFrame {
  readonly elapsedMs: number;
  readonly cursorIndex: number;
  readonly progressPercent: number;
}

export type GhostSource = "personal_best" | "shared_url" | "none";

export interface GhostReplay {
  readonly version: 1;
  readonly snippetId: string;
  readonly label: string;
  readonly netWpm: number;
  readonly accuracyPercent: number;
  readonly durationMs: number;
  readonly frames: readonly ReplayFrame[];
}

export interface GhostDelta {
  readonly hasGhost: boolean;
  readonly ghostProgressPercent: number;
  readonly ghostCursorIndex: number;
  readonly progressDeltaPercent: number;
  readonly timeDeltaMs: number;
  readonly ghostFinished: boolean;
}

export interface GhostSnapshot {
  readonly activeSource: GhostSource;
  readonly activeGhost: GhostReplay | null;
  readonly personalBest: GhostReplay | null;
  readonly delta: GhostDelta;
  readonly shareUrlHash: string | null;
}

export interface ReplayCodecPort {
  encodeToHash(replay: GhostReplay): string;
  decodeFromHash(hash: string): GhostReplay | null;
}

export interface ReplayStoragePort {
  loadPersonalBest(snippetId: string): GhostReplay | null;
  savePersonalBest(replay: GhostReplay): void;
}

export type GhostCommand =
  | { readonly type: "set_snippet"; readonly snippetId: string }
  | { readonly type: "load_shared_hash"; readonly hash: string }
  | { readonly type: "start_recording"; readonly startTimestampMs: number }
  | {
      readonly type: "record_progress";
      readonly timestampMs: number;
      readonly cursorIndex: number;
      readonly progressPercent: number;
    }
  | {
      readonly type: "finish_recording";
      readonly timestampMs: number;
      readonly netWpm: number;
      readonly accuracyPercent: number;
      readonly totalChars: number;
    }
  | { readonly type: "tick_playback"; readonly elapsedMs: number; readonly playerProgressPercent: number }
  | { readonly type: "reset_run" };

export interface GhostEnginePort {
  getSnapshot(): GhostSnapshot;
  dispatch(command: GhostCommand): GhostSnapshot;
}
