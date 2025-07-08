import { MutableRefObject } from "react";
import { GameState } from "../../lib/processing/game-processing/game-state";
import { MusicPlayer } from "../../lib/music-player";
import { drawBackground, drawFeverEffect } from "./draw-utils/draw-background";
import { VisualEffects } from "./utils/types";
import { updateVisualEffects } from "./draw-utils/draw-visual-effects";
import { drawCircle } from "./draw-utils/draw-circle";
import { drawGroupConnections } from "./draw-utils/draw-connections";

// Cache for offscreen canvases
let backgroundCanvas: HTMLCanvasElement | null = null;
let backgroundCtx: CanvasRenderingContext2D | null = null;
let lastBackgroundTime = -1;
let lastCombo = -1;
let lastWidth = 0;
let lastHeight = 0;

export const runGameLoop = (
  gameState: GameState | null,
  musicPlayer: MusicPlayer | null,
  isPlaying: boolean,
  canvasRef: MutableRefObject<HTMLCanvasElement | null>,
  visualEffectsRef: MutableRefObject<VisualEffects>,
  nextEffectId: MutableRefObject<number>,
  isMobile: boolean,
  comboRef: MutableRefObject<number>,
  performanceMode: boolean,
  animationFrameRef: MutableRefObject<number | undefined>,
  _frameTimeRef?: MutableRefObject<number[]>,
  artworkUrlRef?: MutableRefObject<string | null | undefined>,
  draggedPointRef?: MutableRefObject<any>,
  isStudioMode?: boolean
) => {
  const canvas = canvasRef.current;
  const ctx = canvas?.getContext("2d", { alpha: false });
  if (!canvas || !ctx) return;

  if (!gameState || !musicPlayer) return;
  
  // Optimize rendering with better context options
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "low";

  const updateBackground = (musicCurrentTime: number, currentCombo: number) => {
    // Check if canvas size changed
    const sizeChanged = canvas.width !== lastWidth || canvas.height !== lastHeight;
    
    // Create background canvas if it doesn't exist or if size changed
    if (!backgroundCanvas || sizeChanged) {
      backgroundCanvas = document.createElement("canvas");
      backgroundCanvas.width = canvas.width;
      backgroundCanvas.height = canvas.height;
      backgroundCtx = backgroundCanvas.getContext("2d", { alpha: false });
      lastWidth = canvas.width;
      lastHeight = canvas.height;
      lastBackgroundTime = -1; // Force redraw
      lastCombo = -1; // Force redraw
    }

    // Only update background when necessary
    const timeDiff = Math.abs(musicCurrentTime - lastBackgroundTime);
    const needsUpdate = 
      backgroundCtx && 
      (sizeChanged || 
       timeDiff > 100 || 
       currentCombo !== lastCombo);

    if (needsUpdate && backgroundCtx) {
      // Clear with a solid color instead of transparent clear
      backgroundCtx.fillStyle = performanceMode ? "#1A0D1A" : "#12071A";
      backgroundCtx.fillRect(0, 0, backgroundCanvas!.width, backgroundCanvas!.height);
      
      drawBackground(
        backgroundCtx,
        musicCurrentTime,
        currentCombo,
        isMobile,
        performanceMode,
        artworkUrlRef?.current
      );
      lastBackgroundTime = musicCurrentTime;
      lastCombo = currentCombo;
    }
  };

  // Track frame times for performance monitoring
  let lastFrameTime = 0;
  let frameCount = 0;
  let frameTimeSum = 0;
  
  const gameLoop = (timestamp: number) => {
    // Calculate frame time for performance monitoring
    if (lastFrameTime > 0) {
      const frameTime = timestamp - lastFrameTime;
      frameTimeSum += frameTime;
      frameCount++;
      
      // Log average frame time every 60 frames in debug mode
      if (frameCount >= 60) {
        const avgFrameTime = frameTimeSum / frameCount;
        if (avgFrameTime > 16.7) { // More than 60fps
          console.debug(`Average frame time: ${avgFrameTime.toFixed(2)}ms`);
        }
        frameCount = 0;
        frameTimeSum = 0;
      }
    }
    lastFrameTime = timestamp;
    
    // Schedule next frame first to avoid delays
    animationFrameRef.current = requestAnimationFrame(gameLoop);
    
    const musicCurrentTime = isPlaying
      ? musicPlayer.getCurrentTime() * 1000
      : 0;

    // Fill with solid color instead of clear for better performance
    ctx.fillStyle = performanceMode ? "#1A0D1A" : "#12071A";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Update and draw background
    updateBackground(musicCurrentTime, comboRef.current);
    if (backgroundCanvas) {
      ctx.drawImage(backgroundCanvas, 0, 0);
    }

    // Update game state
    gameState.update(musicCurrentTime);

    // Get points to draw
    const pointsToDraw = isStudioMode
      ? gameState.getPoints()
      : gameState.getActivePoints(musicCurrentTime);

    const nextPoint = gameState.getNextPoint();
    const nextGroupId = nextPoint?.groupId;
    const nextGroupNumber = nextPoint?.groupNumber;

    // Draw connections only if there are points
    if (pointsToDraw.length > 0) {
      ctx.save();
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
      ctx.restore();
    }

    // Draw circles
    ctx.save();
    for (const point of pointsToDraw) {
      const isDragged = draggedPointRef?.current && point.id === draggedPointRef.current.id;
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
    ctx.restore();

    // Update visual effects
    ctx.save();
    updateVisualEffects(ctx, visualEffectsRef.current, isMobile);
    ctx.restore();

    // Draw fever effect
    if (!performanceMode) {
      ctx.save();
      drawFeverEffect(ctx, musicCurrentTime, comboRef.current, performanceMode);
      ctx.restore();
    }
  };

  if (animationFrameRef.current) {
    cancelAnimationFrame(animationFrameRef.current);
  }
  animationFrameRef.current = requestAnimationFrame(gameLoop);
};
