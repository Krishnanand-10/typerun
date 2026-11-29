import type {
  ArenaCommand,
  ArenaController,
  ArenaSnapshot,
  ClockPort,
  GhostReplay,
  ReplayStoragePort,
  RetroFxSettings,
  ThemeMode,
  TypingEvent
} from "@typerun/contracts";
import { createGhostEngine, createReplayCodec } from "@typerun/ghost-replay";
import { createPiixpalEngine } from "@typerun/piixpal-core";
import { createSnippetCatalog } from "@typerun/snippets";
import { createTypingEngine } from "@typerun/typing-engine";

export interface BootstrapDeps {
  readonly clock: ClockPort;
  readonly storage: ReplayStoragePort;
  readonly initialHash?: string;
  readonly initialReducedMotion?: boolean;
}

export function createArenaController(deps: BootstrapDeps): ArenaController {
  const catalog = createSnippetCatalog();
  const codec = createReplayCodec();
  const allSnippets = catalog.list();
  const firstSnippet = allSnippets[0];
  if (!firstSnippet) {
    throw new Error("Snippet catalog cannot be empty.");
  }

  let activeSnippet = firstSnippet;
  const typingEngine = createTypingEngine(activeSnippet);
  const ghostEngine = createGhostEngine(deps.storage, codec, activeSnippet.id);
  const piixpalEngine = createPiixpalEngine(deps.initialReducedMotion ?? false);

  let theme: ThemeMode = "dark";
  let timed1Min = false;
  let retroFx: RetroFxSettings = {
    scanlines: true,
    dither: true,
    reducedMotion: deps.initialReducedMotion ?? false
  };

  if (deps.initialHash) {
    const ghostSnap = ghostEngine.dispatch({ type: "load_shared_hash", hash: deps.initialHash });
    const matched = catalog.getById(ghostSnap.activeGhost?.snippetId ?? "");
    if (matched) {
      activeSnippet = matched;
      typingEngine.dispatch({ type: "load_snippet", snippet: matched });
    }
  }

  const listeners = new Set<(snapshot: ArenaSnapshot) => void>();

  function syncGhostPal(progressPercent: number, finished: boolean, hasGhost: boolean): void {
    piixpalEngine.dispatch({
      type: "ghost_progress",
      enabled: hasGhost,
      progressPercent,
      finished
    });
  }

  function currentVariantFilter(): "standard" | "timed1min" | undefined {
    if (activeSnippet.category !== "text") return undefined;
    return timed1Min ? "timed1min" : "standard";
  }

  function getSnapshot(): ArenaSnapshot {
    const typing = typingEngine.getSnapshot();
    const ghost = ghostEngine.getSnapshot();
    const piixpal = piixpalEngine.getSnapshot();
    const variant = currentVariantFilter();
    const filtered = catalog.list({
      language: activeSnippet.language,
      ...(variant ? { variant } : {})
    });
    return {
      activeCategory: activeSnippet.category,
      timed1Min,
      snippets: filtered.length > 0 ? filtered : catalog.list({ language: activeSnippet.language }),
      activeSnippet,
      typing,
      ghost,
      piixpal,
      theme,
      retroFx
    };
  }

  function emit(): void {
    const snap = getSnapshot();
    for (const listener of listeners) {
      listener(snap);
    }
  }

  function handleTypingEvents(events: readonly TypingEvent[]): void {
    for (const ev of events) {
      switch (ev.type) {
        case "session_started": {
          ghostEngine.dispatch({ type: "start_recording", startTimestampMs: ev.timestampMs });
          break;
        }
        case "keystroke_accepted": {
          ghostEngine.dispatch({
            type: "record_progress",
            timestampMs: ev.timestampMs,
            cursorIndex: ev.cursorIndex,
            progressPercent: ev.progressPercent
          });
          piixpalEngine.dispatch({
            type: "player_progress",
            progressPercent: ev.progressPercent,
            netWpm: ev.netWpm,
            timestampMs: ev.timestampMs
          });
          break;
        }
        case "typo_recorded": {
          piixpalEngine.dispatch({ type: "player_stumble", timestampMs: ev.timestampMs });
          break;
        }
        case "session_completed": {
          ghostEngine.dispatch({
            type: "finish_recording",
            timestampMs: ev.timestampMs,
            netWpm: ev.metrics.netWpm,
            accuracyPercent: ev.metrics.accuracyPercent,
            totalChars: activeSnippet.code.length
          });
          piixpalEngine.dispatch({ type: "player_celebrate", timestampMs: ev.timestampMs });
          break;
        }
        case "session_reset": {
          ghostEngine.dispatch({ type: "reset_run" });
          piixpalEngine.dispatch({ type: "reset" });
          break;
        }
      }
    }

    const typing = typingEngine.getSnapshot();
    const ghost = ghostEngine.dispatch({
      type: "tick_playback",
      elapsedMs: typing.metrics.elapsedMs,
      playerProgressPercent: typing.metrics.progressPercent
    });
    syncGhostPal(ghost.delta.ghostProgressPercent, ghost.delta.ghostFinished, ghost.delta.hasGhost);
  }

  const initialGhost = ghostEngine.getSnapshot();
  syncGhostPal(0, false, initialGhost.activeGhost !== null);

  return {
    getSnapshot,
    dispatch(command: ArenaCommand): void {
      const now = deps.clock.now();

      switch (command.type) {
        case "select_category": {
          const variant = command.category === "text" ? (timed1Min ? "timed1min" : "standard") : undefined;
          const list = catalog.list({
            category: command.category,
            ...(variant ? { variant } : {})
          });
          const next = list[0];
          if (next) {
            activeSnippet = next;
            typingEngine.dispatch({ type: "load_snippet", snippet: next });
            const ghost = ghostEngine.dispatch({ type: "set_snippet", snippetId: next.id });
            piixpalEngine.dispatch({ type: "reset" });
            syncGhostPal(0, false, ghost.activeGhost !== null);
          }
          break;
        }
        case "select_language": {
          const variant =
            command.language === "prose" || command.language === "quotes"
              ? timed1Min
                ? "timed1min"
                : "standard"
              : undefined;
          const list = catalog.list({
            language: command.language,
            ...(variant ? { variant } : {})
          });
          const next = list[0] ?? catalog.list({ language: command.language })[0];
          if (next) {
            activeSnippet = next;
            typingEngine.dispatch({ type: "load_snippet", snippet: next });
            const ghost = ghostEngine.dispatch({ type: "set_snippet", snippetId: next.id });
            piixpalEngine.dispatch({ type: "reset" });
            syncGhostPal(0, false, ghost.activeGhost !== null);
          }
          break;
        }
        case "select_snippet": {
          const next = catalog.getById(command.snippetId);
          if (next) {
            activeSnippet = next;
            typingEngine.dispatch({ type: "load_snippet", snippet: next });
            const ghost = ghostEngine.dispatch({ type: "set_snippet", snippetId: next.id });
            piixpalEngine.dispatch({ type: "reset" });
            syncGhostPal(0, false, ghost.activeGhost !== null);
          }
          break;
        }
        case "next_snippet": {
          const variant = currentVariantFilter();
          const categoryList = catalog.list({
            category: activeSnippet.category,
            ...(variant ? { variant } : {})
          });
          if (categoryList.length > 0) {
            const idx = categoryList.findIndex((s) => s.id === activeSnippet.id);
            const next = categoryList[(idx + 1) % categoryList.length];
            if (next) {
              activeSnippet = next;
              typingEngine.dispatch({ type: "load_snippet", snippet: next });
              const ghost = ghostEngine.dispatch({ type: "set_snippet", snippetId: next.id });
              piixpalEngine.dispatch({ type: "reset" });
              syncGhostPal(0, false, ghost.activeGhost !== null);
            }
          }
          break;
        }
        case "toggle_1min_mode": {
          timed1Min = !timed1Min;
          if (activeSnippet.category === "text") {
            const targetVariant = timed1Min ? "timed1min" : "standard";
            const candidate = catalog.list({ category: "text", variant: targetVariant })[0];
            if (candidate) {
              activeSnippet = candidate;
              typingEngine.dispatch({ type: "load_snippet", snippet: candidate });
              ghostEngine.dispatch({ type: "set_snippet", snippetId: candidate.id });
            }
          }
          typingEngine.dispatch({
            type: "set_time_limit",
            timeLimitMs: timed1Min ? 60_000 : null
          });
          ghostEngine.dispatch({ type: "reset_run" });
          piixpalEngine.dispatch({ type: "reset" });
          const ghost = ghostEngine.getSnapshot();
          syncGhostPal(0, false, ghost.activeGhost !== null);
          break;
        }
        case "key_char": {
          const res = typingEngine.dispatch({
            type: "type_char",
            char: command.char,
            timestampMs: now
          });
          handleTypingEvents(res.events);
          break;
        }
        case "key_backspace": {
          const res = typingEngine.dispatch({ type: "backspace", timestampMs: now });
          handleTypingEvents(res.events);
          break;
        }
        case "key_enter": {
          const current = typingEngine.getSnapshot();
          const indent = catalog.computeSmartEnterIndent(
            activeSnippet.code,
            current.cursorIndex,
            activeSnippet.indent
          );
          const res = typingEngine.dispatch({
            type: "smart_enter",
            insertedText: indent.insertedText,
            timestampMs: now
          });
          handleTypingEvents(res.events);
          break;
        }
        case "key_tab": {
          const current = typingEngine.getSnapshot();
          const indent = catalog.computeSmartTabIndent(
            activeSnippet.code,
            current.cursorIndex,
            activeSnippet.indent
          );
          const res = typingEngine.dispatch({
            type: "smart_tab",
            insertedText: indent.insertedText,
            timestampMs: now
          });
          handleTypingEvents(res.events);
          break;
        }
        case "reset_run": {
          if (activeSnippet.category === "text") {
            const variant = currentVariantFilter();
            const categoryList = catalog.list({
              category: "text",
              ...(variant ? { variant } : {})
            });
            if (categoryList.length > 0) {
              const idx = categoryList.findIndex((s) => s.id === activeSnippet.id);
              const next = categoryList[(idx + 1) % categoryList.length];
              if (next) {
                activeSnippet = next;
                typingEngine.dispatch({ type: "load_snippet", snippet: next });
                const ghost = ghostEngine.dispatch({ type: "set_snippet", snippetId: next.id });
                piixpalEngine.dispatch({ type: "reset" });
                syncGhostPal(0, false, ghost.activeGhost !== null);
                break;
              }
            }
          }
          const res = typingEngine.dispatch({ type: "reset" });
          handleTypingEvents(res.events);
          break;
        }
        case "import_ghost_hash": {
          const ghost = ghostEngine.dispatch({ type: "load_shared_hash", hash: command.hash });
          const matched = catalog.getById(ghost.activeGhost?.snippetId ?? "");
          if (matched && matched.id !== activeSnippet.id) {
            activeSnippet = matched;
            typingEngine.dispatch({ type: "load_snippet", snippet: matched });
            piixpalEngine.dispatch({ type: "reset" });
          }
          syncGhostPal(0, false, ghost.activeGhost !== null);
          break;
        }
        case "set_theme": {
          theme = command.theme;
          break;
        }
        case "set_retro_fx": {
          retroFx = { ...retroFx, ...command.patch };
          if (command.patch.reducedMotion !== undefined) {
            piixpalEngine.dispatch({
              type: "set_reduced_motion",
              enabled: command.patch.reducedMotion
            });
          }
          break;
        }
        case "tick": {
          const typingRes = typingEngine.dispatch({ type: "tick", timestampMs: now });
          if (typingRes.events.length > 0) {
            handleTypingEvents(typingRes.events);
          }
          const ghost = ghostEngine.dispatch({
            type: "tick_playback",
            elapsedMs: typingRes.snapshot.metrics.elapsedMs,
            playerProgressPercent: typingRes.snapshot.metrics.progressPercent
          });
          piixpalEngine.dispatch({ type: "tick", timestampMs: now });
          syncGhostPal(
            ghost.delta.ghostProgressPercent,
            ghost.delta.ghostFinished,
            ghost.delta.hasGhost
          );
          break;
        }
      }

      emit();
    },
    subscribe(listener: (snapshot: ArenaSnapshot) => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose(): void {
      listeners.clear();
    }
  };
}

function createLocalStorageAdapter(): ReplayStoragePort {
  const PREFIX = "typerun:pb:v1:";
  return {
    loadPersonalBest(snippetId: string): GhostReplay | null {
      try {
        const raw = window.localStorage.getItem(`${PREFIX}${snippetId}`);
        return raw ? (JSON.parse(raw) as GhostReplay) : null;
      } catch {
        return null;
      }
    },
    savePersonalBest(replay: GhostReplay): void {
      try {
        window.localStorage.setItem(`${PREFIX}${replay.snippetId}`, JSON.stringify(replay));
      } catch {
        // Ignore storage quota errors in restricted environments
      }
    }
  };
}

export function bootstrapWebArena(): ArenaController {
  const reducedMotion =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return createArenaController({
    clock: { now: () => performance.now() },
    storage: createLocalStorageAdapter(),
    initialHash: typeof window !== "undefined" ? window.location.hash : "",
    initialReducedMotion: reducedMotion
  });
}
