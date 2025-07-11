import { MutableRefObject } from "react";
import { GameState } from "../../lib/processing/game-processing/game-state";
import { MusicPlayer } from "../../lib/music-player";
import { drawBackground, drawFeverEffect } from "./draw-utils/draw-background";
import { VisualEffects } from "./utils/types";
import { updateVisualEffects } from "./draw-utils/draw-visual-effects";
import { drawCircle } from "./draw-utils/draw-circle";
import { drawGroupConnections } from "./draw-utils/draw-connections";

let lastFrameTime = 0;
const TARGET_FPS = 60;
const FRAME_TIME = 1000 / TARGET_FPS;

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
  const ctx = canvas?.getContext("2d", { alpha: true });
  if (!canvas || !ctx) return;

  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!gameState || !musicPlayer) return;

  const gameLoop = (timestamp: number) => {
    const deltaTime = timestamp - lastFrameTime;

    if (deltaTime < FRAME_TIME && !isStudioMode) {
      animationFrameRef.current = requestAnimationFrame(gameLoop);
      return;
    }

    lastFrameTime = timestamp;
    animationFrameRef.current = requestAnimationFrame(gameLoop);

    const musicCurrentTime = isPlaying
      ? musicPlayer.getCurrentTime() * 1000
      : 0;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    gameState.update(musicCurrentTime);

    const pointsToDraw = isStudioMode
      ? gameState.getPoints()
      : gameState.getActivePoints(musicCurrentTime);

    if (pointsToDraw.length === 0) {
      updateVisualEffects(ctx, visualEffectsRef.current, isMobile);
      return;
    }

    const nextPoint = gameState.getNextPoint();
    const nextGroupId = nextPoint?.groupId;
    const nextGroupNumber = nextPoint?.groupNumber;

    if (pointsToDraw.length > 1) {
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

    const pointsToRender = performanceMode
      ? pointsToDraw.slice(0, Math.min(pointsToDraw.length, 20))
      : pointsToDraw;

    for (const point of pointsToRender) {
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

    updateVisualEffects(ctx, visualEffectsRef.current, isMobile);

    if (!performanceMode) {
      drawFeverEffect(ctx, musicCurrentTime, combo, performanceMode);
    }
  };

  if (animationFrameRef.current) {
    cancelAnimationFrame(animationFrameRef.current);
  }
  animationFrameRef.current = requestAnimationFrame(gameLoop);
};
