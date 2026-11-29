import { describe, expect, it } from "vitest";
import type { GhostReplay, ReplayStoragePort } from "@typerun/contracts";
import { createGhostEngine, createReplayCodec } from "./index.js";

function createMemoryStorage(initial: Record<string, GhostReplay> = {}): ReplayStoragePort {
  const store = new Map<string, GhostReplay>(Object.entries(initial));
  return {
    loadPersonalBest(snippetId) {
      return store.get(snippetId) ?? null;
    },
    savePersonalBest(replay) {
      store.set(replay.snippetId, replay);
    }
  };
}

describe("ghost-replay", () => {
  it("round-trips GhostReplay through URL hash codec and rejects malformed hashes", () => {
    const codec = createReplayCodec();
    const sample: GhostReplay = {
      version: 1,
      snippetId: "rust-binary-search",
      label: "Alice",
      netWpm: 92,
      accuracyPercent: 98,
      durationMs: 12500,
      frames: [
        { elapsedMs: 0, cursorIndex: 0, progressPercent: 0 },
        { elapsedMs: 6250, cursorIndex: 50, progressPercent: 50 },
        { elapsedMs: 12500, cursorIndex: 100, progressPercent: 100 }
      ]
    };

    const hash = codec.encodeToHash(sample);
    expect(hash.startsWith("#ghost=")).toBe(true);
    expect(codec.decodeFromHash(hash)).toEqual(sample);
    expect(codec.decodeFromHash("#ghost=!!!invalid!!!")).toBeNull();
    expect(codec.decodeFromHash("")).toBeNull();
  });

  it("saves personal best when faster and computes live +/- delta", () => {
    const storage = createMemoryStorage();
    const codec = createReplayCodec();
    const engine = createGhostEngine(storage, codec, "ts-debounce");

    engine.dispatch({ type: "start_recording", startTimestampMs: 1000 });
    engine.dispatch({
      type: "record_progress",
      timestampMs: 2000,
      cursorIndex: 10,
      progressPercent: 50
    });
    const afterFinish = engine.dispatch({
      type: "finish_recording",
      timestampMs: 3000,
      netWpm: 80,
      accuracyPercent: 100,
      totalChars: 20
    });

    expect(afterFinish.personalBest?.netWpm).toBe(80);
    expect(afterFinish.shareUrlHash).toMatch(/^#ghost=/);

    // Race against the saved PB
    engine.dispatch({ type: "reset_run" });
    const mid = engine.dispatch({
      type: "tick_playback",
      elapsedMs: 1000,
      playerProgressPercent: 60
    });
    expect(mid.delta.hasGhost).toBe(true);
    expect(mid.delta.ghostProgressPercent).toBe(50);
    expect(mid.delta.progressDeltaPercent).toBe(10);
    expect(mid.delta.timeDeltaMs).toBeLessThan(0); // player is ahead
  });

  it("loads shared friend ghost from URL hash", () => {
    const storage = createMemoryStorage();
    const codec = createReplayCodec();
    const friendReplay: GhostReplay = {
      version: 1,
      snippetId: "go-http-health",
      label: "Friend",
      netWpm: 110,
      accuracyPercent: 99,
      durationMs: 4000,
      frames: [
        { elapsedMs: 0, cursorIndex: 0, progressPercent: 0 },
        { elapsedMs: 4000, cursorIndex: 40, progressPercent: 100 }
      ]
    };
    const hash = codec.encodeToHash(friendReplay);
    const engine = createGhostEngine(storage, codec, "ts-debounce");
    const snap = engine.dispatch({ type: "load_shared_hash", hash });

    expect(snap.activeSource).toBe("shared_url");
    expect(snap.activeGhost?.label).toBe("Friend");
  });
});
