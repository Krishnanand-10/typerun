import type {
  CharState,
  CodeSnippet,
  KeystrokeRecord,
  TypingCommand,
  TypingEnginePort,
  TypingEngineResult,
  TypingEvent,
  TypingMetrics,
  TypingSessionStatus,
  TypingSnapshot
} from "@typerun/contracts";
import { computeBigramLatencyStats, computeKeyLatencyStats } from "./analytics.js";

export function createTypingEngine(initialSnippet: CodeSnippet): TypingEnginePort {
  let snippet = initialSnippet;
  let cursorIndex = 0;
  let status: TypingSessionStatus = "idle";
  let charStates: CharState[] = new Array<CharState>(snippet.code.length).fill("pending");
  let records: KeystrokeRecord[] = [];
  let totalKeystrokes = 0;
  let errorCount = 0;
  let startTimestampMs: number | null = null;
  let endTimestampMs: number | null = null;
  let lastTimestampMs: number | null = null;
  let timeLimitMs: number | null = null;

  function resetForSnippet(nextSnippet: CodeSnippet): void {
    snippet = nextSnippet;
    cursorIndex = 0;
    status = "idle";
    charStates = new Array<CharState>(snippet.code.length).fill("pending");
    records = [];
    totalKeystrokes = 0;
    errorCount = 0;
    startTimestampMs = null;
    endTimestampMs = null;
    lastTimestampMs = null;
  }

  function computeMetrics(): TypingMetrics {
    const codeLen = snippet.code.length;
    let correctChars = 0;
    let activeErrors = 0;
    for (let i = 0; i < charStates.length; i += 1) {
      if (charStates[i] === "correct") correctChars += 1;
      else if (charStates[i] === "incorrect") activeErrors += 1;
    }

    const elapsedMs =
      startTimestampMs === null
        ? 0
        : Math.max(0, (endTimestampMs ?? lastTimestampMs ?? startTimestampMs) - startTimestampMs);
    const minutes = elapsedMs / 60000;
    const rawWpm = minutes > 0 ? Math.round((totalKeystrokes / 5) / minutes) : 0;
    const netWpm = minutes > 0 ? Math.max(0, Math.round(((correctChars - activeErrors) / 5) / minutes)) : 0;
    const accuracyPercent =
      totalKeystrokes === 0
        ? 100
        : Math.max(0, Math.round(((totalKeystrokes - errorCount) / totalKeystrokes) * 100));
    const progressPercent = codeLen === 0 ? 100 : Math.round((cursorIndex / codeLen) * 1000) / 10;

    return {
      netWpm,
      rawWpm,
      accuracyPercent,
      elapsedMs,
      progressPercent,
      totalKeystrokes,
      errorCount,
      activeErrors,
      slowestKeys: computeKeyLatencyStats(records),
      slowestBigrams: computeBigramLatencyStats(records)
    };
  }

  function buildSnapshot(): TypingSnapshot {
    const metrics = computeMetrics();
    const remainingMs =
      timeLimitMs === null ? null : Math.max(0, timeLimitMs - metrics.elapsedMs);
    return {
      snippetId: snippet.id,
      code: snippet.code,
      cursorIndex,
      status,
      charStates: [...charStates],
      metrics,
      startTimestampMs,
      endTimestampMs,
      timeLimitMs,
      remainingMs
    };
  }

  function checkTimeLimit(timestampMs: number, events: TypingEvent[]): boolean {
    if (
      status === "running" &&
      timeLimitMs !== null &&
      startTimestampMs !== null &&
      timestampMs - startTimestampMs >= timeLimitMs
    ) {
      status = "completed";
      endTimestampMs = startTimestampMs + timeLimitMs;
      lastTimestampMs = endTimestampMs;
      events.push({
        type: "session_completed",
        snippetId: snippet.id,
        metrics: computeMetrics(),
        timestampMs: endTimestampMs
      });
      return true;
    }
    return false;
  }

  function applyChar(char: string, timestampMs: number, events: TypingEvent[]): void {
    if (status === "completed" || cursorIndex >= snippet.code.length) {
      return;
    }

    if (status === "idle") {
      status = "running";
      startTimestampMs = timestampMs;
      events.push({ type: "session_started", snippetId: snippet.id, timestampMs });
    } else if (checkTimeLimit(timestampMs, events)) {
      return;
    }

    const expected = snippet.code[cursorIndex] ?? "";
    const correct = char === expected;
    const deltaMs = lastTimestampMs === null ? 0 : Math.max(0, timestampMs - lastTimestampMs);
    lastTimestampMs = timestampMs;

    charStates[cursorIndex] = correct ? "correct" : "incorrect";
    totalKeystrokes += 1;
    if (!correct) {
      errorCount += 1;
    }

    records.push({
      index: cursorIndex,
      expected,
      actual: char,
      correct,
      timestampMs,
      deltaMs
    });

    cursorIndex += 1;
    const metrics = computeMetrics();

    if (correct) {
      events.push({
        type: "keystroke_accepted",
        cursorIndex,
        progressPercent: metrics.progressPercent,
        timestampMs,
        netWpm: metrics.netWpm
      });
    } else {
      events.push({
        type: "typo_recorded",
        cursorIndex: cursorIndex - 1,
        expected,
        actual: char,
        timestampMs
      });
    }

    if (cursorIndex >= snippet.code.length) {
      status = "completed";
      endTimestampMs = timestampMs;
      const finalMetrics = computeMetrics();
      events.push({
        type: "session_completed",
        snippetId: snippet.id,
        metrics: finalMetrics,
        timestampMs
      });
    }
  }

  function applyText(text: string, timestampMs: number, events: TypingEvent[]): void {
    for (let i = 0; i < text.length; i += 1) {
      const ch = text[i];
      if (ch !== undefined) {
        applyChar(ch, timestampMs, events);
      }
    }
  }

  return {
    getSnapshot: buildSnapshot,
    dispatch(command: TypingCommand): TypingEngineResult {
      const events: TypingEvent[] = [];

      switch (command.type) {
        case "load_snippet": {
          resetForSnippet(command.snippet);
          events.push({ type: "session_reset", snippetId: snippet.id });
          break;
        }
        case "set_time_limit": {
          timeLimitMs = command.timeLimitMs;
          resetForSnippet(snippet);
          events.push({ type: "session_reset", snippetId: snippet.id });
          break;
        }
        case "reset": {
          resetForSnippet(snippet);
          events.push({ type: "session_reset", snippetId: snippet.id });
          break;
        }
        case "type_char": {
          applyChar(command.char, command.timestampMs, events);
          break;
        }
        case "smart_enter":
        case "smart_tab": {
          applyText(command.insertedText, command.timestampMs, events);
          break;
        }
        case "backspace": {
          if (status === "running" && cursorIndex > 0) {
            cursorIndex -= 1;
            charStates[cursorIndex] = "pending";
            lastTimestampMs = command.timestampMs;
          }
          break;
        }
        case "tick": {
          if (status === "running") {
            if (!checkTimeLimit(command.timestampMs, events)) {
              lastTimestampMs = Math.max(
                lastTimestampMs ?? command.timestampMs,
                command.timestampMs
              );
            }
          }
          break;
        }
      }

      return {
        snapshot: buildSnapshot(),
        events
      };
    }
  };
}
