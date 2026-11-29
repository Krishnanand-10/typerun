export type PalMood = "idle" | "nap" | "walk" | "sprint" | "stumble" | "celebrate";

export type PixelGrid = readonly (readonly number[])[];

export interface SpriteFrame {
  readonly width: number;
  readonly height: number;
  readonly pixels: PixelGrid;
}

export interface PalActorSnapshot {
  readonly id: "player" | "ghost";
  readonly mood: PalMood;
  readonly progressPercent: number;
  readonly frameIndex: number;
  readonly sprite: SpriteFrame;
  readonly flipX: boolean;
  readonly dithered: boolean;
}

export interface PiixpalSnapshot {
  readonly player: PalActorSnapshot;
  readonly ghost: PalActorSnapshot | null;
  readonly reducedMotion: boolean;
}

export type PiixpalCommand =
  | { readonly type: "set_reduced_motion"; readonly enabled: boolean }
  | { readonly type: "player_progress"; readonly progressPercent: number; readonly netWpm: number; readonly timestampMs: number }
  | { readonly type: "player_stumble"; readonly timestampMs: number }
  | { readonly type: "player_celebrate"; readonly timestampMs: number }
  | { readonly type: "ghost_progress"; readonly enabled: boolean; readonly progressPercent: number; readonly finished: boolean }
  | { readonly type: "tick"; readonly timestampMs: number }
  | { readonly type: "reset" };

export interface PiixpalPort {
  getSnapshot(): PiixpalSnapshot;
  dispatch(command: PiixpalCommand): PiixpalSnapshot;
}
