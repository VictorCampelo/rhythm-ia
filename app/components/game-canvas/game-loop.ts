import { MutableRefObject } from "react";
import { GameState } from "../../lib/game-processing/game-state";
import { MusicPlayer } from "../../lib/music-player";
import { drawCircle, drawGroupConnections } from "./draw-utils";
import { drawBackground, drawFeverEffect } from "./draw-utils/background";
import { VisualEffects } from "./types";
import { updateVisualEffects } from "./visual-effects";
import { ClickablePoint } from "@/lib/shared/types";

const TARGET_FPS = 60;
const FRAME_TIME = 1000 / TARGET_FPS;
const MAX_DELTA_TIME = FRAME_TIME * 2;
const SYNC_THRESHOLD = 16;

let lastFrameTime = 0;
let frameCount = 0;
let lastMusicTime = 0;
let timeDrift = 0;

export const runGameLoop = (
  gameState: GameState | null,
  musicPlayer: MusicPlayer | null,
  isPlaying: boolean,
  canvasRef: MutableRefObject<HTMLCanvasElement | null>,
  visualEffectsRef: MutableRefObject<VisualEffects>,
  nextEffectId: MutableRefObject<number>,
  isMobile: boolean,
  combo: number,
  performanceMode: boolean,
  animationFrameRef: MutableRefObject<number | undefined>,
  _frameTimeRef?: MutableRefObject<number[]>,
  artworkUrl?: string | null,
  draggedPoint?: any,
  isStudioMode?: boolean
) => {
  const canvas = canvasRef.current;
  const ctx = canvas?.getContext("2d");
  if (!canvas || !ctx) return;

  if (!gameState || !musicPlayer) return;

  const gameLoop = (timestamp: number) => {
    animationFrameRef.current = requestAnimationFrame(gameLoop);
    const musicCurrentTime = isPlaying ? musicPlayer.getCurrentTime() * 1000 : 0;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background
    drawBackground(
      ctx,
      musicCurrentTime,
      combo,
      isMobile,
      performanceMode,
      artworkUrl
    );

    // Update game state
    gameState.update(musicCurrentTime);

    // Determine which points to draw
    const pointsToDraw = isStudioMode
      ? gameState.getPoints()
      : gameState.getActivePoints(musicCurrentTime);

    const nextPoint = gameState.getNextPoint();
    const nextGroupId = nextPoint?.groupId;
    const nextGroupNumber = nextPoint?.groupNumber;

    // Draw connections
    if (pointsToDraw.length > 0) {
      drawGroupConnections(
        ctx,
        pointsToDraw,
        musicCurrentTime,
        gameState.APPEAR_WINDOW,
        gameState.OK_WINDOW,
        isMobile,
        performanceMode,
        nextEffectId,
        visualEffectsRef,
        isStudioMode
      );
    }

    // Draw circles
    for (const point of pointsToDraw) {
      const isDragged = draggedPoint && point.id === draggedPoint.id;
      drawCircle(
        ctx,
        point,
        musicCurrentTime,
        nextPoint,
        gameState.APPEAR_WINDOW,
        gameState.OK_WINDOW,
        nextGroupId,
        nextGroupNumber,
        isMobile,
        performanceMode,
        nextEffectId,
        visualEffectsRef,
        isStudioMode
      );
    }

    // Update visual effects
    updateVisualEffects(ctx, visualEffectsRef.current, isMobile);

    if (!performanceMode) {
      drawFeverEffect(ctx, musicCurrentTime, combo, performanceMode);
    }

    lastFrameTime = timestamp;
  };

  if (animationFrameRef.current) {
    cancelAnimationFrame(animationFrameRef.current);
  }
  animationFrameRef.current = requestAnimationFrame(gameLoop);
};
