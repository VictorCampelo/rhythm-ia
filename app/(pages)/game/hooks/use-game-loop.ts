import { RefObject } from 'react';
import { GameState } from '../../../lib/processing/game-processing/game-state';
import { ClickablePoint } from '../../../lib/types/game-canvas-types';
import { MusicPlayer } from '../../../lib/utils/music-player';
import { drawFeverEffect } from '../utils/draw-utils/draw-background';
import { drawCircle } from '../utils/draw-utils/draw-circle';
import { drawGroupConnections } from '../utils/draw-utils/draw-connections';
import { updateFunEffects } from '../utils/draw-utils/draw-fun-effects';
import { updateVisualEffects } from '../utils/draw-utils/draw-visual-effects';
import { VisualEffects } from '../utils/types';

// High FPS management for smooth animations
// Target 120 FPS when the device supports it, falls back to 60 FPS
const supportsHighRefreshRate =
  typeof globalThis.window !== 'undefined' &&
  (globalThis.window.screen as any)?.refreshRate > 60;
const TARGET_FPS = supportsHighRefreshRate ? 120 : 60;
const FRAME_TIME = 1000 / TARGET_FPS;
let lastFrameTime = 0;

// Cache DPI value for performance
let cachedDpr = 1;
if (typeof globalThis.window !== 'undefined') {
  cachedDpr = Math.min(globalThis.window.devicePixelRatio || 1, 3);
}

export const useGameLoop = (
  gameState: GameState | null,
  musicPlayer: MusicPlayer | null,
  isPlaying: boolean,
  canvasRef: RefObject<HTMLCanvasElement | null>,
  visualEffectsRef: RefObject<VisualEffects>,
  _nextEffectId: RefObject<number>,
  isMobile: boolean,
  combo: number,
  performanceMode: boolean,
  animationFrameRef: RefObject<number | undefined>,
  isStudioMode?: boolean
) => {
  const canvas = canvasRef.current;
  const ctx = canvas?.getContext('2d', {
    alpha: true,
    desynchronized: true, // Reduces input latency
  });
  if (!canvas || !ctx) return;

  // Don't clear canvas at the start - let game loop handle it
  if (!gameState || !musicPlayer) return;

  // Get DPI for coordinate calculations
  const dpr = cachedDpr;
  // Calculate display dimensions (CSS pixels, not canvas pixels)
  const displayWidth = canvas.width / dpr;
  const displayHeight = canvas.height / dpr;

  const gameLoop = (timestamp: number) => {
    const deltaTime = timestamp - lastFrameTime;

    // Adaptive frame rate limiting - more lenient for high-refresh displays
    const adjustedFrameTime = isStudioMode ? FRAME_TIME : FRAME_TIME * 0.95;
    if (deltaTime < adjustedFrameTime && !isStudioMode) {
      animationFrameRef.current = requestAnimationFrame(gameLoop);
      return;
    }

    lastFrameTime = timestamp;

    // Get precise timing for better synchronization
    const musicCurrentTime = isPlaying
      ? musicPlayer.getCurrentTime() * 1000
      : 0;

    // Apply a small buffer to compensate for rendering delay
    // Reduced delay for tighter sync with higher FPS
    const renderingDelayBuffer = isMobile ? 5 : 3;
    const adjustedCurrentTime = musicCurrentTime + renderingDelayBuffer;

    // Clear canvas with background color (use display dimensions)
    ctx.fillStyle = '#1a1a2e'; // Dark background
    ctx.fillRect(0, 0, displayWidth, displayHeight);

    gameState.update(adjustedCurrentTime);

    const pointsToDraw = gameState.getActivePoints(adjustedCurrentTime);
    const nextPoint = gameState.getNextPoint();
    const nextGroupId = nextPoint?.groupId;

    // Always draw group connections for better visual feedback
    if (pointsToDraw.length > 1) {
      drawGroupConnections(
        ctx,
        pointsToDraw,
        adjustedCurrentTime,
        gameState.APPEAR_WINDOW,
        gameState.OK_WINDOW,
        isMobile,
        performanceMode,
        _nextEffectId,
        visualEffectsRef,
        isStudioMode
      );
    }

    // Render all points for better gameplay
    const pointsToRender = pointsToDraw;

    for (const point of pointsToRender) {
      drawCircle(
        ctx,
        point,
        adjustedCurrentTime,
        gameState.APPEAR_WINDOW,
        gameState.OK_WINDOW,
        nextGroupId,
        isMobile,
        performanceMode,
        isStudioMode
      );
    }

    // Draw timing indicator for better gameplay
    if (!isStudioMode) {
      const nextPoint = gameState.getNextPoint();
      if (nextPoint) {
        const timeToHit = nextPoint.time - adjustedCurrentTime;
        if (timeToHit > 0 && timeToHit <= 1000) {
          // Within 1 second
          // Use display dimensions (CSS pixels) for DPI-aware rendering
          drawTimingIndicator(
            ctx,
            nextPoint,
            timeToHit,
            displayWidth,
            displayHeight,
            isMobile
          );
        }
      }
    }

    updateVisualEffects(ctx, visualEffectsRef, isMobile);

    // Update fun effects (fire, flying text, etc)
    updateFunEffects(ctx, visualEffectsRef, isMobile, performanceMode);

    if (!performanceMode) {
      drawFeverEffect(ctx, adjustedCurrentTime, combo, performanceMode);
    }

    // Schedule next frame
    animationFrameRef.current = requestAnimationFrame(gameLoop);
  };

  if (animationFrameRef.current) {
    cancelAnimationFrame(animationFrameRef.current);
  }
  animationFrameRef.current = requestAnimationFrame(gameLoop);
};

const drawTimingIndicator = (
  ctx: CanvasRenderingContext2D,
  point: ClickablePoint,
  timeToHit: number,
  canvasWidth: number,
  canvasHeight: number,
  isMobile: boolean = false
) => {
  // Use display dimensions (CSS pixels) for proper positioning with DPI scaling
  const x = point.x * canvasWidth;
  const y = point.y * canvasHeight;

  // Calculate progress (0 to 1) as the note approaches
  const maxTime = 1000; // Max time for the indicator
  const progress = 1 - timeToHit / maxTime;

  // Only show indicator when close to hitting time
  if (progress < 0.3) return; // Don't show until we're close enough

  // Adjust base radius for mobile - smaller for better visibility
  const baseRadius = isMobile ? 45 : 60;
  const pulseAmount = Math.sin(Date.now() * 0.01) * (isMobile ? 2 : 3);
  const radius = baseRadius + pulseAmount + progress * (isMobile ? 15 : 20);

  // Calculate opacity based on proximity to hit time
  let opacity = 0;
  if (timeToHit <= 300) {
    // Within 300ms of hitting
    opacity = 1 - timeToHit / 300; // Fade in as we get closer
  } else if (timeToHit > 300 && timeToHit <= 600) {
    opacity = 0.3; // Medium opacity for medium timing
  } else if (timeToHit > 600 && timeToHit <= 1000) {
    opacity = 0.15; // Low opacity for early timing
  }

  // Adjust line width for mobile
  const lineWidth = isMobile ? 2 : 3;
  const innerLineWidth = isMobile ? 1.5 : 2;

  // Draw pulsing outer ring
  ctx.save();
  ctx.globalAlpha = opacity * 0.6;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = '#FFD700'; // Gold color for good timing
  ctx.lineWidth = lineWidth;
  ctx.stroke();

  // Draw inner timing zone indicators
  if (timeToHit <= 150) {
    // Perfect window
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.7, 0, Math.PI * 2);
    ctx.strokeStyle = '#00FF00'; // Green for perfect timing
    ctx.lineWidth = innerLineWidth;
    ctx.stroke();
  } else if (timeToHit <= 300) {
    // Good window
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.7, 0, Math.PI * 2);
    ctx.strokeStyle = '#00BFFF'; // Blue for good timing
    ctx.lineWidth = innerLineWidth;
    ctx.stroke();
  }

  ctx.restore();
};
