import type {
  PalActorSnapshot,
  PalMood,
  PiixpalCommand,
  PiixpalPort,
  PiixpalSnapshot
} from "@typerun/contracts";
import { getSpriteFrame } from "./sprites.js";

const STUMBLE_DURATION_MS = 450;
const NAP_IDLE_MS = 6000;
const FRAME_INTERVAL_MS = 180;

export function createPiixpalEngine(initialReducedMotion = false): PiixpalPort {
  let reducedMotion = initialReducedMotion;
  let playerMood: PalMood = "idle";
  let playerProgress = 0;
  let frameIndex = 0;
  let lastFrameTickMs = 0;
  let lastActivityMs = 0;
  let stumbleUntilMs = 0;
  let completed = false;

  let ghostEnabled = false;
  let ghostMood: PalMood = "idle";
  let ghostProgress = 0;

  function effectiveMood(mood: PalMood): PalMood {
    if (!reducedMotion) return mood;
    if (mood === "celebrate") return "celebrate";
    if (mood === "stumble") return "stumble";
    return "idle";
  }

  function buildActor(
    id: "player" | "ghost",
    mood: PalMood,
    progressPercent: number,
    dithered: boolean
  ): PalActorSnapshot {
    const shownMood = effectiveMood(mood);
    const shownFrame = reducedMotion ? 0 : frameIndex;
    return {
      id,
      mood: shownMood,
      progressPercent: Math.max(0, Math.min(100, progressPercent)),
      frameIndex: shownFrame,
      sprite: getSpriteFrame(shownMood, shownFrame),
      flipX: false,
      dithered
    };
  }

  function buildSnapshot(): PiixpalSnapshot {
    return {
      player: buildActor("player", playerMood, playerProgress, false),
      ghost: ghostEnabled ? buildActor("ghost", ghostMood, ghostProgress, true) : null,
      reducedMotion
    };
  }

  return {
    getSnapshot: buildSnapshot,
    dispatch(command: PiixpalCommand): PiixpalSnapshot {
      switch (command.type) {
        case "set_reduced_motion": {
          reducedMotion = command.enabled;
          break;
        }
        case "player_progress": {
          playerProgress = command.progressPercent;
          lastActivityMs = command.timestampMs;
          if (!completed && command.timestampMs >= stumbleUntilMs) {
            playerMood = command.netWpm >= 60 ? "sprint" : "walk";
          }
          break;
        }
        case "player_stumble": {
          lastActivityMs = command.timestampMs;
          stumbleUntilMs = command.timestampMs + STUMBLE_DURATION_MS;
          if (!completed) {
            playerMood = "stumble";
          }
          break;
        }
        case "player_celebrate": {
          completed = true;
          playerProgress = 100;
          playerMood = "celebrate";
          lastActivityMs = command.timestampMs;
          break;
        }
        case "ghost_progress": {
          ghostEnabled = command.enabled;
          ghostProgress = command.progressPercent;
          if (!ghostEnabled) {
            ghostMood = "idle";
          } else if (command.finished) {
            ghostMood = "celebrate";
          } else if (command.progressPercent > 0) {
            ghostMood = "sprint";
          } else {
            ghostMood = "idle";
          }
          break;
        }
        case "tick": {
          if (!reducedMotion && command.timestampMs - lastFrameTickMs >= FRAME_INTERVAL_MS) {
            frameIndex = (frameIndex + 1) % 2;
            lastFrameTickMs = command.timestampMs;
          }
          if (!completed) {
            if (playerMood === "stumble" && command.timestampMs >= stumbleUntilMs) {
              playerMood = playerProgress > 0 ? "walk" : "idle";
            } else if (
              playerMood !== "nap" &&
              playerMood === "idle" &&
              lastActivityMs > 0 &&
              command.timestampMs - lastActivityMs >= NAP_IDLE_MS
            ) {
              playerMood = "nap";
            }
          }
          break;
        }
        case "reset": {
          playerMood = "idle";
          playerProgress = 0;
          frameIndex = 0;
          lastFrameTickMs = 0;
          lastActivityMs = 0;
          stumbleUntilMs = 0;
          completed = false;
          ghostProgress = 0;
          ghostMood = "idle";
          break;
        }
      }
      return buildSnapshot();
    }
  };
}
