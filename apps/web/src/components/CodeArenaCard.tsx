import { useEffect, useRef } from "react";
import type { ArenaCommand, ArenaSnapshot } from "@typerun/contracts";
import { PiixpalOverlay } from "./PiixpalOverlay.js";

interface CodeArenaCardProps {
  readonly snapshot: ArenaSnapshot;
  readonly dispatch: (cmd: ArenaCommand) => void;
}

function displayChar(ch: string): string {
  if (ch === "\n") return "↵\n";
  if (ch === "\t") return "→   ";
  return ch;
}

export function CodeArenaCard({ snapshot, dispatch }: CodeArenaCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const { typing, ghost, piixpal, theme, activeSnippet } = snapshot;

  useEffect(() => {
    cardRef.current?.focus();
  }, [activeSnippet.id]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>): void {
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === "Escape") {
      e.preventDefault();
      dispatch({ type: "reset_run" });
      return;
    }
    if (e.key === "Backspace") {
      e.preventDefault();
      dispatch({ type: "key_backspace" });
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      dispatch({ type: "key_enter" });
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      dispatch({ type: "key_tab" });
      return;
    }
    if (e.key.length === 1) {
      e.preventDefault();
      dispatch({ type: "key_char", char: e.key });
    }
  }

  return (
    <div className="code-card-wrap">
      <PiixpalOverlay
        piixpal={piixpal}
        theme={theme}
        onPalPoke={() => dispatch({ type: "tick" })}
      />
      <div
        ref={cardRef}
        tabIndex={0}
        role="textbox"
        aria-label={`Typing arena for ${activeSnippet.title}`}
        className="code-card"
        onKeyDown={handleKeyDown}
      >
        <div className="progress-track">
          {ghost.delta.hasGhost && (
            <div
              className="progress-fill-ghost"
              style={{ width: `${ghost.delta.ghostProgressPercent}%` }}
            />
          )}
          <div
            className="progress-fill-player"
            style={{ width: `${typing.metrics.progressPercent}%` }}
          />
        </div>

        <pre className="code-pre">
          {Array.from(typing.code).map((ch, idx) => {
            const state = typing.charStates[idx] ?? "pending";
            const isCursor = idx === typing.cursorIndex && typing.status !== "completed";
            const isGhostCursor =
              ghost.delta.hasGhost &&
              idx === ghost.delta.ghostCursorIndex &&
              typing.status === "running";

            const cls = [
              `ch-${state}`,
              isCursor ? "ch-cursor" : "",
              isGhostCursor ? "ch-ghost-cursor" : ""
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <span key={idx} className={cls}>
                {displayChar(ch)}
              </span>
            );
          })}
        </pre>
      </div>
    </div>
  );
}
