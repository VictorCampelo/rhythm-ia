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
  const ctx = canvas?.getContext("2d");
  if (!canvas || !ctx) return;

  if (!gameState || !musicPlayer) return;

  let backgroundCanvas: HTMLCanvasElement | null = null;
  let backgroundCtx: CanvasRenderingContext2D | null = null;
  let lastBackgroundTime = -1;
  let lastCombo = -1;

  const updateBackground = (musicCurrentTime: number, currentCombo: number) => {
    if (!backgroundCanvas) {
      backgroundCanvas = document.createElement("canvas");
      backgroundCanvas.width = canvas.width;
      backgroundCanvas.height = canvas.height;
      backgroundCtx = backgroundCanvas.getContext("2d");
    }

    if (
      backgroundCtx &&
      (Math.abs(musicCurrentTime - lastBackgroundTime) > 100 ||
        currentCombo !== lastCombo)
    ) {
      backgroundCtx.clearRect(
        0,
        0,
        backgroundCanvas.width,
        backgroundCanvas.height
      );
      drawBackground(
        backgroundCtx,
        musicCurrentTime,
        currentCombo,
        isMobile,
        performanceMode,
        artworkUrl
      );
      lastBackgroundTime = musicCurrentTime;
      lastCombo = currentCombo;
    }
  };

  const gameLoop = (timestamp: number) => {
    animationFrameRef.current = requestAnimationFrame(gameLoop);
    const musicCurrentTime = isPlaying
      ? musicPlayer.getCurrentTime() * 1000
      : 0;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    updateBackground(musicCurrentTime, combo);

    if (backgroundCanvas) {
      ctx.drawImage(backgroundCanvas, 0, 0);
    }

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
