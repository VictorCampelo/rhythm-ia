import { MutableRefObject } from "react";
import { GameState } from "../../lib/processing/game-processing/game-state";
import { MusicPlayer } from "../../lib/music-player";
import { drawBackground, drawFeverEffect } from "./draw-utils/draw-background";
import { VisualEffects } from "./utils/types";
import { updateVisualEffects } from "./draw-utils/draw-visual-effects";
import { drawCircle } from "./draw-utils/draw-circle";
import { drawGroupConnections } from "./draw-utils/draw-connections";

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
  
  // Garantir que o canvas tenha transparência
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!gameState || !musicPlayer) return;

  // Background removido completamente - gerenciado pelo MobileLayout

  const gameLoop = (timestamp: number) => {
    animationFrameRef.current = requestAnimationFrame(gameLoop);
    const musicCurrentTime = isPlaying
      ? musicPlayer.getCurrentTime() * 1000
      : 0;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    gameState.update(musicCurrentTime);

    const pointsToDraw = isStudioMode
      ? gameState.getPoints()
      : gameState.getActivePoints(musicCurrentTime);

    const nextPoint = gameState.getNextPoint();
    const nextGroupId = nextPoint?.groupId;
    const nextGroupNumber = nextPoint?.groupNumber;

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
