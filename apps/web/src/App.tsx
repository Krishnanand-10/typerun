import { useEffect, useState } from "react";
import type {
  ArenaController,
  ArenaSnapshot,
  SnippetCategory,
  SnippetLanguage,
  ThemeMode
} from "@typerun/contracts";
import { AnalyticsPanel } from "./components/AnalyticsPanel.js";
import { CodeArenaCard } from "./components/CodeArenaCard.js";

const CODE_LANGUAGES: readonly SnippetLanguage[] = ["rust", "go", "typescript", "regex"];
const TEXT_LANGUAGES: readonly SnippetLanguage[] = [
  "physics",
  "chemistry",
  "biology",
  "science",
  "prose",
  "quotes"
];

const THEMES: readonly { readonly id: ThemeMode; readonly label: string }[] = [
  { id: "dark", label: "PIIXPAL DARK" },
  { id: "light", label: "PIIXPAL PAPER" },
  { id: "dracula", label: "DRACULA" },
  { id: "nord", label: "NORD" },
  { id: "gruvbox", label: "GRUVBOX" },
  { id: "tokyo-night", label: "TOKYO NIGHT" },
  { id: "catppuccin", label: "CATPPUCCIN" },
  { id: "amber-crt", label: "AMBER CRT" },
  { id: "phosphor-crt", label: "PHOSPHOR CRT" }
];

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

  const { activeCategory, timed1Min, typing, ghost, activeSnippet, snippets, theme, retroFx } =
    snapshot;
  const visibleLanguages = activeCategory === "code" ? CODE_LANGUAGES : TEXT_LANGUAGES;

  useEffect(() => {
    if (activeCategory === "text" && !timed1Min && typing.status === "completed") {
      const nextTimer = window.setTimeout(() => {
        controller.dispatch({ type: "next_snippet" });
      }, 1200);
      return () => window.clearTimeout(nextTimer);
    }
    return undefined;
  }, [activeCategory, timed1Min, typing.status, activeSnippet.id, controller]);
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
            {(["code", "text"] as readonly SnippetCategory[]).map((cat) => (
              <button
                key={cat}
                type="button"
                className={`retro-btn ${activeCategory === cat ? "active" : ""}`}
                onClick={() => controller.dispatch({ type: "select_category", category: cat })}
              >
                {cat === "code" ? "CODE" : "TEXT"}
              </button>
            ))}
            <button
              type="button"
              className={`retro-btn ${timed1Min ? "active" : ""}`}
              onClick={() => controller.dispatch({ type: "toggle_1min_mode" })}
            >
              1 MIN
            </button>
          </div>

          <div className="controls-row">
            {visibleLanguages.map((lang) => (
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
            <select
              aria-label="Color theme"
              className="retro-btn"
              value={theme}
              onChange={(e) =>
                controller.dispatch({
                  type: "set_theme",
                  theme: e.target.value as ThemeMode
                })
              }
            >
              {THEMES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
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
            onClick={() => controller.dispatch({ type: "next_snippet" })}
          >
            NEXT
          </button>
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
          {timed1Min && typing.remainingMs !== null && (
            <div className="hud-cell">
              <span className="hud-label">1 MIN TIMER</span>
              <span
                className="hud-value"
                style={{
                  color: typing.remainingMs <= 10_000 ? "var(--error)" : "var(--warn)"
                }}
              >
                {(typing.remainingMs / 1000).toFixed(1)}s
              </span>
            </div>
          )}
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
