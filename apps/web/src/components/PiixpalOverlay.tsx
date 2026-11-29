import { useEffect, useRef, useState } from "react";
import type { PalActorSnapshot, PiixpalSnapshot, ThemeMode } from "@typerun/contracts";

interface PiixpalOverlayProps {
  readonly piixpal: PiixpalSnapshot;
  readonly theme: ThemeMode;
  readonly onPalPoke: () => void;
}

interface PalSpriteCanvasProps {
  readonly actor: PalActorSnapshot;
  readonly theme: ThemeMode;
  readonly onPoke?: () => void;
}

function getPalette(theme: ThemeMode, isGhost: boolean): Record<number, string> {
  if (isGhost) {
    return {
      1: "#7dd3fc",
      2: "#bae6fd",
      3: theme === "dark" ? "#0b0b0c" : "#1e293b",
      4: "#38bdf8"
    };
  }
  return {
    1: theme === "dark" ? "#38f29e" : "#0b7a4b",
    2: theme === "dark" ? "#f4f4f0" : "#0b0b0c",
    3: theme === "dark" ? "#0b0b0c" : "#ffffff",
    4: "#ff4d6d"
  };
}

function PalSpriteCanvas({ actor, theme, onPoke }: PalSpriteCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hoveredActive, setHoveredActive] = useState(false);
  const scale = 3;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height, pixels } = actor.sprite;
    ctx.clearRect(0, 0, width * scale, height * scale);
    ctx.globalAlpha = actor.dithered ? 0.65 : 1;

    const palette = getPalette(theme, actor.dithered);
    for (let y = 0; y < height; y += 1) {
      const row = pixels[y];
      if (!row) continue;
      for (let x = 0; x < width; x += 1) {
        const val = row[x] ?? 0;
        if (val === 0) continue;
        if (actor.dithered && (x + y) % 2 === 1) continue;
        const color = palette[val];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
  }, [actor.sprite, actor.dithered, theme]);

  function isActivePixelAt(clientX: number, clientY: number): boolean {
    const canvas = canvasRef.current;
    if (!canvas) return false;
    const rect = canvas.getBoundingClientRect();
    const px = Math.floor(((clientX - rect.left) / rect.width) * actor.sprite.width);
    const py = Math.floor(((clientY - rect.top) / rect.height) * actor.sprite.height);
    const val = actor.sprite.pixels[py]?.[px] ?? 0;
    return val !== 0;
  }

  return (
    <div
      className="piixpal-actor"
      style={{
        left: `${Math.max(3, Math.min(97, actor.progressPercent))}%`
      }}
    >
      {hoveredActive && (
        <div className="piixpal-tooltip">
          {actor.id === "ghost" ? "GHOST" : "PAL"}: {actor.mood}
        </div>
      )}
      <canvas
        ref={canvasRef}
        width={actor.sprite.width * scale}
        height={actor.sprite.height * scale}
        className="piixpal-canvas"
        style={{ cursor: hoveredActive && onPoke ? "pointer" : "default" }}
        onMouseMove={(e) => setHoveredActive(isActivePixelAt(e.clientX, e.clientY))}
        onMouseLeave={() => setHoveredActive(false)}
        onClick={(e) => {
          if (onPoke && isActivePixelAt(e.clientX, e.clientY)) {
            onPoke();
          }
        }}
      />
    </div>
  );
}

export function PiixpalOverlay({ piixpal, theme, onPalPoke }: PiixpalOverlayProps) {
  return (
    <div className="piixpal-overlay" aria-hidden="true">
      {piixpal.ghost && <PalSpriteCanvas actor={piixpal.ghost} theme={theme} />}
      <PalSpriteCanvas actor={piixpal.player} theme={theme} onPoke={onPalPoke} />
    </div>
  );
}
