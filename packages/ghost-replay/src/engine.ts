import type {
  GhostCommand,
  GhostDelta,
  GhostEnginePort,
  GhostReplay,
  GhostSnapshot,
  GhostSource,
  ReplayCodecPort,
  ReplayFrame,
  ReplayStoragePort
} from "@typerun/contracts";

const EMPTY_DELTA: GhostDelta = {
  hasGhost: false,
  ghostProgressPercent: 0,
  ghostCursorIndex: 0,
  progressDeltaPercent: 0,
  timeDeltaMs: 0,
  ghostFinished: false
};

function interpolateAtElapsed(frames: readonly ReplayFrame[], elapsedMs: number): {
  progressPercent: number;
  cursorIndex: number;
} {
  if (frames.length === 0) return { progressPercent: 0, cursorIndex: 0 };
  const first = frames[0]!;
  if (elapsedMs <= first.elapsedMs) {
    return { progressPercent: first.progressPercent, cursorIndex: first.cursorIndex };
  }
  const last = frames[frames.length - 1]!;
  if (elapsedMs >= last.elapsedMs) {
    return { progressPercent: last.progressPercent, cursorIndex: last.cursorIndex };
  }

  for (let i = 1; i < frames.length; i += 1) {
    const prev = frames[i - 1]!;
    const curr = frames[i]!;
    if (elapsedMs <= curr.elapsedMs) {
      const span = curr.elapsedMs - prev.elapsedMs;
      const ratio = span > 0 ? (elapsedMs - prev.elapsedMs) / span : 1;
      return {
        progressPercent:
          Math.round((prev.progressPercent + (curr.progressPercent - prev.progressPercent) * ratio) * 10) /
          10,
        cursorIndex: Math.round(prev.cursorIndex + (curr.cursorIndex - prev.cursorIndex) * ratio)
      };
    }
  }

  return { progressPercent: last.progressPercent, cursorIndex: last.cursorIndex };
}

function interpolateGhostTimeAtProgress(
  frames: readonly ReplayFrame[],
  progressPercent: number
): number {
  if (frames.length === 0) return 0;
  const first = frames[0]!;
  if (progressPercent <= first.progressPercent) return first.elapsedMs;
  const last = frames[frames.length - 1]!;
  if (progressPercent >= last.progressPercent) return last.elapsedMs;

  for (let i = 1; i < frames.length; i += 1) {
    const prev = frames[i - 1]!;
    const curr = frames[i]!;
    if (progressPercent <= curr.progressPercent) {
      const span = curr.progressPercent - prev.progressPercent;
      const ratio = span > 0 ? (progressPercent - prev.progressPercent) / span : 1;
      return prev.elapsedMs + (curr.elapsedMs - prev.elapsedMs) * ratio;
    }
  }
  return last.elapsedMs;
}

function isBetterReplay(candidate: GhostReplay, current: GhostReplay | null): boolean {
  if (!current) return true;
  if (candidate.netWpm !== current.netWpm) return candidate.netWpm > current.netWpm;
  return candidate.durationMs < current.durationMs;
}

export function createGhostEngine(
  storage: ReplayStoragePort,
  codec: ReplayCodecPort,
  initialSnippetId: string
): GhostEnginePort {
  let snippetId = initialSnippetId;
  let personalBest: GhostReplay | null = storage.loadPersonalBest(snippetId);
  let sharedGhost: GhostReplay | null = null;
  let recordingStartMs: number | null = null;
  let recordedFrames: ReplayFrame[] = [];
  let delta: GhostDelta = EMPTY_DELTA;

  function resolveActive(): { source: GhostSource; ghost: GhostReplay | null } {
    if (sharedGhost && sharedGhost.snippetId === snippetId) {
      return { source: "shared_url", ghost: sharedGhost };
    }
    if (personalBest) {
      return { source: "personal_best", ghost: personalBest };
    }
    return { source: "none", ghost: null };
  }

  function buildSnapshot(): GhostSnapshot {
    const { source, ghost } = resolveActive();
    const shareTarget = personalBest ?? ghost;
    return {
      activeSource: source,
      activeGhost: ghost,
      personalBest,
      delta,
      shareUrlHash: shareTarget ? codec.encodeToHash(shareTarget) : null
    };
  }

  function resetPlayback(): void {
    recordingStartMs = null;
    recordedFrames = [];
    const { ghost } = resolveActive();
    delta = ghost
      ? {
          hasGhost: true,
          ghostProgressPercent: 0,
          ghostCursorIndex: 0,
          progressDeltaPercent: 0,
          timeDeltaMs: 0,
          ghostFinished: false
        }
      : EMPTY_DELTA;
  }

  resetPlayback();

  return {
    getSnapshot: buildSnapshot,
    dispatch(command: GhostCommand): GhostSnapshot {
      switch (command.type) {
        case "set_snippet": {
          snippetId = command.snippetId;
          personalBest = storage.loadPersonalBest(snippetId);
          if (sharedGhost && sharedGhost.snippetId !== snippetId) {
            sharedGhost = null;
          }
          resetPlayback();
          break;
        }
        case "load_shared_hash": {
          const decoded = codec.decodeFromHash(command.hash);
          if (decoded) {
            sharedGhost = decoded;
            if (decoded.snippetId !== snippetId) {
              snippetId = decoded.snippetId;
              personalBest = storage.loadPersonalBest(snippetId);
            }
            resetPlayback();
          }
          break;
        }
        case "start_recording": {
          recordingStartMs = command.startTimestampMs;
          recordedFrames = [{ elapsedMs: 0, cursorIndex: 0, progressPercent: 0 }];
          break;
        }
        case "record_progress": {
          if (recordingStartMs === null) {
            recordingStartMs = command.timestampMs;
            recordedFrames = [{ elapsedMs: 0, cursorIndex: 0, progressPercent: 0 }];
          }
          const elapsedMs = Math.max(0, command.timestampMs - recordingStartMs);
          recordedFrames.push({
            elapsedMs,
            cursorIndex: command.cursorIndex,
            progressPercent: command.progressPercent
          });
          break;
        }
        case "finish_recording": {
          if (recordingStartMs !== null) {
            const durationMs = Math.max(0, command.timestampMs - recordingStartMs);
            recordedFrames.push({
              elapsedMs: durationMs,
              cursorIndex: command.totalChars,
              progressPercent: 100
            });
            const completed: GhostReplay = {
              version: 1,
              snippetId,
              label: "PB",
              netWpm: command.netWpm,
              accuracyPercent: command.accuracyPercent,
              durationMs,
              frames: recordedFrames
            };
            if (isBetterReplay(completed, personalBest)) {
              personalBest = completed;
              storage.savePersonalBest(completed);
            }
            recordingStartMs = null;
          }
          break;
        }
        case "tick_playback": {
          const { ghost } = resolveActive();
          if (!ghost) {
            delta = EMPTY_DELTA;
            break;
          }
          const pos = interpolateAtElapsed(ghost.frames, command.elapsedMs);
          const ghostTimeAtPlayer = interpolateGhostTimeAtProgress(
            ghost.frames,
            command.playerProgressPercent
          );
          delta = {
            hasGhost: true,
            ghostProgressPercent: pos.progressPercent,
            ghostCursorIndex: pos.cursorIndex,
            progressDeltaPercent:
              Math.round((command.playerProgressPercent - pos.progressPercent) * 10) / 10,
            timeDeltaMs: Math.round(command.elapsedMs - ghostTimeAtPlayer),
            ghostFinished: command.elapsedMs >= ghost.durationMs
          };
          break;
        }
        case "reset_run": {
          resetPlayback();
          break;
        }
      }
      return buildSnapshot();
    }
  };
}
