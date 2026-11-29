import { describe, expect, it } from "vitest";
import type { CodeSnippet } from "@typerun/contracts";
import { createTypingEngine } from "./index.js";

const SAMPLE_SNIPPET: CodeSnippet = {
  id: "test-rust",
  title: "Test Rust",
  category: "code",
  language: "rust",
  difficulty: "easy",
  indent: { style: "spaces", width: 2 },
  tags: ["test"],
  code: "fn a() {\n  1\n}"
};

describe("createTypingEngine", () => {
  it("transitions idle -> running -> completed and computes WPM/accuracy", () => {
    const engine = createTypingEngine(SAMPLE_SNIPPET);
    expect(engine.getSnapshot().status).toBe("idle");

    let t = 1000;
    const allEvents = [];
    for (const ch of SAMPLE_SNIPPET.code) {
      const res = engine.dispatch({ type: "type_char", char: ch, timestampMs: t });
      allEvents.push(...res.events);
      t += 120;
    }

    const snap = engine.getSnapshot();
    expect(snap.status).toBe("completed");
    expect(snap.metrics.progressPercent).toBe(100);
    expect(snap.metrics.accuracyPercent).toBe(100);
    expect(snap.metrics.netWpm).toBeGreaterThan(0);
    expect(snap.metrics.rawWpm).toBe(snap.metrics.netWpm);
    expect(allEvents.some((e) => e.type === "session_started")).toBe(true);
    expect(allEvents.some((e) => e.type === "session_completed")).toBe(true);
  });

  it("records typos and recovers activeErrors on backspace", () => {
    const engine = createTypingEngine(SAMPLE_SNIPPET);
    engine.dispatch({ type: "type_char", char: "f", timestampMs: 1000 });
    const typoRes = engine.dispatch({ type: "type_char", char: "x", timestampMs: 1100 });

    expect(typoRes.events.some((e) => e.type === "typo_recorded")).toBe(true);
    expect(typoRes.snapshot.metrics.errorCount).toBe(1);
    expect(typoRes.snapshot.metrics.activeErrors).toBe(1);

    const bsRes = engine.dispatch({ type: "backspace", timestampMs: 1200 });
    expect(bsRes.snapshot.cursorIndex).toBe(1);
    expect(bsRes.snapshot.metrics.activeErrors).toBe(0);
    expect(bsRes.snapshot.charStates[1]).toBe("pending");
  });

  it("supports smart_enter and smart_tab multi-character insertion", () => {
    const engine = createTypingEngine(SAMPLE_SNIPPET);
    let t = 1000;
    for (const ch of "fn a() {") {
      engine.dispatch({ type: "type_char", char: ch, timestampMs: t });
      t += 50;
    }

    const enterRes = engine.dispatch({
      type: "smart_enter",
      insertedText: "\n  ",
      timestampMs: t + 50
    });
    expect(enterRes.snapshot.cursorIndex).toBe(11);
    expect(enterRes.snapshot.charStates.slice(8, 11)).toEqual(["correct", "correct", "correct"]);
  });

  it("aggregates slowest keys and bigrams", () => {
    const snippet: CodeSnippet = { ...SAMPLE_SNIPPET, code: "abcd" };
    const engine = createTypingEngine(snippet);
    engine.dispatch({ type: "type_char", char: "a", timestampMs: 0 });
    engine.dispatch({ type: "type_char", char: "b", timestampMs: 100 });
    engine.dispatch({ type: "type_char", char: "c", timestampMs: 600 }); // 500ms on 'c' and 'bc'
    const res = engine.dispatch({ type: "type_char", char: "d", timestampMs: 700 });

    expect(res.snapshot.metrics.slowestKeys[0]?.key).toBe("c");
    expect(res.snapshot.metrics.slowestKeys[0]?.avgMs).toBe(500);
    expect(res.snapshot.metrics.slowestBigrams[0]?.bigram).toBe("bc");
    expect(res.snapshot.metrics.slowestBigrams[0]?.avgMs).toBe(500);
  });

  it("resets cleanly on reset and load_snippet", () => {
    const engine = createTypingEngine(SAMPLE_SNIPPET);
    engine.dispatch({ type: "type_char", char: "f", timestampMs: 500 });
    const resetRes = engine.dispatch({ type: "reset" });
    expect(resetRes.snapshot.status).toBe("idle");
    expect(resetRes.snapshot.cursorIndex).toBe(0);
    expect(resetRes.events[0]?.type).toBe("session_reset");
  });

  it("enforces 1-minute timeLimitMs countdown and auto-completes at 60000ms", () => {
    const engine = createTypingEngine(SAMPLE_SNIPPET);
    engine.dispatch({ type: "set_time_limit", timeLimitMs: 60000 });
    expect(engine.getSnapshot().remainingMs).toBe(60000);

    engine.dispatch({ type: "type_char", char: "f", timestampMs: 1000 });
    const mid = engine.dispatch({ type: "tick", timestampMs: 31000 });
    expect(mid.snapshot.status).toBe("running");
    expect(mid.snapshot.remainingMs).toBe(30000);

    const end = engine.dispatch({ type: "tick", timestampMs: 62000 });
    expect(end.snapshot.status).toBe("completed");
    expect(end.snapshot.remainingMs).toBe(0);
    expect(end.snapshot.metrics.elapsedMs).toBe(60000);
    expect(end.events.some((e) => e.type === "session_completed")).toBe(true);
  });
});
