import { describe, expect, it } from "vitest";
import { createPiixpalEngine } from "./index.js";

describe("createPiixpalEngine", () => {
  it("transitions mood based on typing speed, stumble, and completion", () => {
    const pal = createPiixpalEngine(false);
    expect(pal.getSnapshot().player.mood).toBe("idle");
    expect(pal.getSnapshot().player.sprite.width).toBe(12);
    expect(pal.getSnapshot().player.sprite.height).toBe(12);

    const walk = pal.dispatch({
      type: "player_progress",
      progressPercent: 20,
      netWpm: 45,
      timestampMs: 1000
    });
    expect(walk.player.mood).toBe("walk");

    const sprint = pal.dispatch({
      type: "player_progress",
      progressPercent: 40,
      netWpm: 82,
      timestampMs: 1200
    });
    expect(sprint.player.mood).toBe("sprint");

    const stumble = pal.dispatch({ type: "player_stumble", timestampMs: 1300 });
    expect(stumble.player.mood).toBe("stumble");

    const recovered = pal.dispatch({ type: "tick", timestampMs: 1800 });
    expect(recovered.player.mood).toBe("walk");

    const celebrate = pal.dispatch({ type: "player_celebrate", timestampMs: 2000 });
    expect(celebrate.player.mood).toBe("celebrate");
    expect(celebrate.player.progressPercent).toBe(100);
  });

  it("supports dithered ghost pal and reduced motion", () => {
    const pal = createPiixpalEngine(true);
    const snap = pal.dispatch({
      type: "ghost_progress",
      enabled: true,
      progressPercent: 55,
      finished: false
    });

    expect(snap.reducedMotion).toBe(true);
    expect(snap.ghost?.dithered).toBe(true);
    expect(snap.ghost?.mood).toBe("idle"); // calm due to reducedMotion
    expect(snap.ghost?.frameIndex).toBe(0);
  });
});
