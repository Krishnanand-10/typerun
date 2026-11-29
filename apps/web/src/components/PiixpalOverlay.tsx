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

const THEME_PALETTES: Record<
  ThemeMode,
  { readonly primary: string; readonly ear: string; readonly eye: string; readonly ghost: string }
> = {
  dark: { primary: "#38f29e", ear: "#f4f4f0", eye: "#0b0b0c", ghost: "#7dd3fc" },
  light: { primary: "#0b7a4b", ear: "#0b0b0c", eye: "#ffffff", ghost: "#0369a1" },
  dracula: { primary: "#ff79c6", ear: "#f8f8f2", eye: "#282a36", ghost: "#8be9fd" },
  nord: { primary: "#88c0d0", ear: "#eceff4", eye: "#2e3440", ghost: "#a3be8c" },
  gruvbox: { primary: "#fabd2f", ear: "#ebdbb2", eye: "#282828", ghost: "#83a598" },
  "tokyo-night": { primary: "#7aa2f7", ear: "#c0caf5", eye: "#1a1b26", ghost: "#bb9af7" },
  catppuccin: { primary: "#cba6f7", ear: "#cdd6f4", eye: "#1e1e2e", ghost: "#89dceb" },
  "amber-crt": { primary: "#ffb000", ear: "#ffd166", eye: "#0e0c08", ghost: "#ff8800" },
  "phosphor-crt": { primary: "#33ff33", ear: "#ccff33", eye: "#0a0e0a", ghost: "#00e5ff" }
};

function getPalette(theme: ThemeMode, isGhost: boolean): Record<number, string> {
  const t = THEME_PALETTES[theme];
  if (isGhost) {
    return {
      1: t.ghost,
      2: t.ear,
      3: t.eye,
      4: t.primary
    };
  }
  return {
    1: t.primary,
    2: t.ear,
    3: t.eye,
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
