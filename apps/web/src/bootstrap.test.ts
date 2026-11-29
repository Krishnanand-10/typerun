import { describe, expect, it } from "vitest";
import type { GhostReplay, ReplayStoragePort } from "@typerun/contracts";
import { createArenaController } from "./bootstrap.js";

function createTestStorage(): ReplayStoragePort {
  const map = new Map<string, GhostReplay>();
  return {
    loadPersonalBest: (id) => map.get(id) ?? null,
    savePersonalBest: (r) => map.set(r.snippetId, r)
  };
}

describe("bootstrap composition root", () => {
  it("wires typing, ghost replay, and piixpal companion end-to-end", () => {
    let now = 1000;
    const controller = createArenaController({
      clock: { now: () => (now += 80) },
      storage: createTestStorage(),
      initialReducedMotion: false
    });

    const initial = controller.getSnapshot();
    expect(initial.piixpal.player.mood).toBe("idle");
    expect(initial.typing.status).toBe("idle");

    for (const ch of initial.activeSnippet.code) {
      controller.dispatch({ type: "key_char", char: ch });
    }

    const done = controller.getSnapshot();
    expect(done.typing.status).toBe("completed");
    expect(done.typing.metrics.progressPercent).toBe(100);
    expect(done.ghost.personalBest?.netWpm).toBeGreaterThan(0);
    expect(done.ghost.shareUrlHash).toMatch(/^#ghost=/);
    expect(done.piixpal.player.mood).toBe("celebrate");
  });

  it("respects reducedMotion toggle via ArenaCommand", () => {
    const controller = createArenaController({
      clock: { now: () => 500 },
      storage: createTestStorage(),
      initialReducedMotion: false
    });

    controller.dispatch({ type: "set_retro_fx", patch: { reducedMotion: true } });
    expect(controller.getSnapshot().piixpal.reducedMotion).toBe(true);
  });

  it("switches between code and text categories and applies web themes", () => {
    const controller = createArenaController({
      clock: { now: () => 500 },
      storage: createTestStorage(),
      initialReducedMotion: false
    });

    expect(controller.getSnapshot().activeCategory).toBe("code");
    controller.dispatch({ type: "select_category", category: "text" });
    expect(controller.getSnapshot().activeCategory).toBe("text");
    expect(controller.getSnapshot().activeSnippet.category).toBe("text");

    controller.dispatch({ type: "set_theme", theme: "dracula" });
    expect(controller.getSnapshot().theme).toBe("dracula");
  });

  it("rotates paragraphs with next_snippet and toggles 1-min timed mode", () => {
    const controller = createArenaController({
      clock: { now: () => 1000 },
      storage: createTestStorage(),
      initialReducedMotion: false
    });

    controller.dispatch({ type: "select_category", category: "text" });
    const firstId = controller.getSnapshot().activeSnippet.id;
    controller.dispatch({ type: "next_snippet" });
    expect(controller.getSnapshot().activeSnippet.id).not.toBe(firstId);

    controller.dispatch({ type: "toggle_1min_mode" });
    expect(controller.getSnapshot().timed1Min).toBe(true);
    expect(controller.getSnapshot().typing.remainingMs).toBe(60000);
    expect(controller.getSnapshot().activeSnippet.variant).toBe("timed1min");
  });
});
