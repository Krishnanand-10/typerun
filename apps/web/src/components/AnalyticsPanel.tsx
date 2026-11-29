import { useState } from "react";
import type { ArenaCommand, ArenaSnapshot } from "@typerun/contracts";

interface AnalyticsPanelProps {
  readonly snapshot: ArenaSnapshot;
  readonly dispatch: (cmd: ArenaCommand) => void;
}

function formatKeyLabel(key: string): string {
  if (key === " ") return "SPACE";
  if (key === "\n") return "ENTER";
  if (key === "\t") return "TAB";
  return key;
}

export function AnalyticsPanel({ snapshot, dispatch }: AnalyticsPanelProps) {
  const [hashInput, setHashInput] = useState("");
  const [copied, setCopied] = useState(false);
  const { typing, ghost } = snapshot;

  function handleCopyShare(): void {
    if (!ghost.shareUrlHash) return;
    const url = `${window.location.origin}${window.location.pathname}${ghost.shareUrlHash}`;
    void navigator.clipboard?.writeText(url);
    window.location.hash = ghost.shareUrlHash;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  function handleImport(): void {
    if (!hashInput.trim()) return;
    dispatch({ type: "import_ghost_hash", hash: hashInput.trim() });
    setHashInput("");
  }

  return (
    <div className="analytics-grid">
      <div className="panel-box">
        <div className="panel-title">Slowest Keys &amp; Bigrams</div>
        {typing.metrics.slowestKeys.length === 0 ? (
          <div className="stat-row" style={{ color: "var(--fg-muted)" }}>
            <span>Start typing to capture keystroke latency...</span>
          </div>
        ) : (
          <>
            {typing.metrics.slowestKeys.slice(0, 3).map((item) => (
              <div key={item.key} className="stat-row">
                <span>KEY [{formatKeyLabel(item.key)}]</span>
                <span>
                  {item.avgMs}ms avg ({item.maxMs}ms max)
                </span>
              </div>
            ))}
            {typing.metrics.slowestBigrams.slice(0, 3).map((item) => (
              <div key={item.bigram} className="stat-row">
                <span>
                  BIGRAM [{item.bigram.split("").map(formatKeyLabel).join("→")}]
                </span>
                <span>{item.avgMs}ms avg</span>
              </div>
            ))}
          </>
        )}
      </div>

      <div className="panel-box">
        <div className="panel-title">Ghost Racer &amp; Shareable Replay</div>
        <div className="stat-row">
          <span>ACTIVE GHOST</span>
          <span>
            {ghost.activeGhost
              ? `${ghost.activeSource === "shared_url" ? "FRIEND" : "PB"} (${ghost.activeGhost.netWpm} WPM)`
              : "NONE YET — FINISH A RUN"}
          </span>
        </div>
        <div className="controls-row">
          <button
            type="button"
            className="retro-btn"
            disabled={!ghost.shareUrlHash}
            onClick={handleCopyShare}
          >
            {copied ? "COPIED #GHOST URL" : "COPY SHARE URL"}
          </button>
        </div>
        <div className="controls-row">
          <input
            type="text"
            className="retro-input"
            placeholder="Paste #ghost=... hash to race friend"
            value={hashInput}
            onChange={(e) => setHashInput(e.target.value)}
          />
          <button type="button" className="retro-btn" onClick={handleImport}>
            LOAD
          </button>
        </div>
      </div>
    </div>
  );
}
