import { useEffect, useState } from "react";
import type { ArenaController, ArenaSnapshot, SnippetLanguage } from "@typerun/contracts";
import { AnalyticsPanel } from "./components/AnalyticsPanel.js";
import { CodeArenaCard } from "./components/CodeArenaCard.js";

const LANGUAGES: readonly SnippetLanguage[] = ["rust", "go", "typescript", "regex"];

interface AppProps {
  readonly controller: ArenaController;
}

export function App({ controller }: AppProps) {
  const [snapshot, setSnapshot] = useState<ArenaSnapshot>(() => controller.getSnapshot());

  useEffect(() => {
    const unsub = controller.subscribe(setSnapshot);
    const timer = window.setInterval(() => {
      controller.dispatch({ type: "tick" });
    }, 120);
    return () => {
      window.clearInterval(timer);
      unsub();
    };
  }, [controller]);

  const { typing, ghost, activeSnippet, snippets, theme, retroFx } = snapshot;
  const deltaSign = ghost.delta.timeDeltaMs <= 0 ? "-" : "+";
  const deltaText = ghost.delta.hasGhost
    ? `${deltaSign}${(Math.abs(ghost.delta.timeDeltaMs) / 1000).toFixed(2)}s`
    : "--";

  const shellClasses = [
    "arena-shell",
    retroFx.dither ? "fx-dither" : "",
    retroFx.scanlines ? "fx-scanlines" : ""
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={shellClasses} data-theme={theme}>
      <div className="arena-container">
        <header className="pixel-header">
          <div className="brand-title">
            <span>TYPERUN</span>
            <span className="pixel-badge accent">PIIXPAL</span>
          </div>

          <div className="controls-row">
            {LANGUAGES.map((lang) => (
              <button
                key={lang}
                type="button"
                className={`retro-btn ${activeSnippet.language === lang ? "active" : ""}`}
                onClick={() => controller.dispatch({ type: "select_language", language: lang })}
              >
                {lang}
              </button>
            ))}
          </div>

          <div className="controls-row">
            <button
              type="button"
              className={`retro-btn ${retroFx.scanlines ? "active" : ""}`}
              onClick={() =>
                controller.dispatch({
                  type: "set_retro_fx",
                  patch: { scanlines: !retroFx.scanlines }
                })
              }
            >
              CRT
            </button>
            <button
              type="button"
              className={`retro-btn ${retroFx.dither ? "active" : ""}`}
              onClick={() =>
                controller.dispatch({
                  type: "set_retro_fx",
                  patch: { dither: !retroFx.dither }
                })
              }
            >
              DITHER
            </button>
            <button
              type="button"
              className={`retro-btn ${retroFx.reducedMotion ? "active" : ""}`}
              onClick={() =>
                controller.dispatch({
                  type: "set_retro_fx",
                  patch: { reducedMotion: !retroFx.reducedMotion }
                })
              }
            >
              CALM
            </button>
            <button
              type="button"
              className="retro-btn"
              onClick={() =>
                controller.dispatch({
                  type: "set_theme",
                  theme: theme === "dark" ? "light" : "dark"
                })
              }
            >
              {theme === "dark" ? "LIGHT" : "DARK"}
            </button>
          </div>
        </header>

        <div className="controls-row">
          {snippets.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`retro-btn ${s.id === activeSnippet.id ? "active" : ""}`}
              onClick={() => controller.dispatch({ type: "select_snippet", snippetId: s.id })}
            >
              {s.title}
            </button>
          ))}
          <button
            type="button"
            className="retro-btn"
            onClick={() => controller.dispatch({ type: "reset_run" })}
          >
            RESET [ESC]
          </button>
        </div>

        <section className="hud-strip">
          <div className="hud-cell">
            <span className="hud-label">NET WPM</span>
            <span className="hud-value">{typing.metrics.netWpm}</span>
          </div>
          <div className="hud-cell">
            <span className="hud-label">RAW WPM</span>
            <span className="hud-value">{typing.metrics.rawWpm}</span>
          </div>
          <div className="hud-cell">
            <span className="hud-label">ACCURACY</span>
            <span className="hud-value">{typing.metrics.accuracyPercent}%</span>
          </div>
          <div className="hud-cell">
            <span className="hud-label">GHOST DELTA</span>
            <span
              className="hud-value"
              style={{
                color: !ghost.delta.hasGhost
                  ? "var(--fg-muted)"
                  : ghost.delta.timeDeltaMs <= 0
                    ? "var(--accent)"
                    : "var(--error)"
              }}
            >
              {deltaText}
            </span>
          </div>
        </section>

        <CodeArenaCard snapshot={snapshot} dispatch={(cmd) => controller.dispatch(cmd)} />

        <AnalyticsPanel snapshot={snapshot} dispatch={(cmd) => controller.dispatch(cmd)} />
      </div>
    </div>
  );
}
