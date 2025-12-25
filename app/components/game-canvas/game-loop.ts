import { MutableRefObject, RefObject } from 'react';
import { GameState } from '../../lib/processing/game-processing/game-state';
import { MusicPlayer } from '../../lib/music-player';
import { drawFeverEffect } from './draw-utils/draw-background';
import { VisualEffects } from './utils/types';
import { updateVisualEffects } from './draw-utils/draw-visual-effects';
import { drawCircle } from './draw-utils/draw-circle';
import { drawGroupConnections } from './draw-utils/draw-connections';
import { ClickablePoint } from '../../lib/types/game-canvas-types';

let lastFrameTime = 0;
const TARGET_FPS = 60;
const FRAME_TIME = 1000 / TARGET_FPS;

export const runGameLoop = (
  gameState: GameState | null,
  musicPlayer: MusicPlayer | null,
  isPlaying: boolean,
  canvasRef: RefObject<HTMLCanvasElement | null>,
  visualEffectsRef: RefObject<VisualEffects>,
  nextEffectId: RefObject<number>,
  isMobile: boolean,
  combo: number,
  performanceMode: boolean,
  animationFrameRef: RefObject<number | undefined>,
  _frameTimeRef?: RefObject<number[]>,
  artworkUrl?: string | null,
  draggedPoint?: any,
  isStudioMode?: boolean
) => {
  const canvas = canvasRef.current;
  const ctx = canvas?.getContext('2d', { alpha: true });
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

    // Get precise timing for better synchronization
    const musicCurrentTime = isPlaying
      ? musicPlayer.getCurrentTime() * 1000
      : 0;

    // Apply a small buffer to compensate for rendering delay
    // This helps align the visual elements with the audio
    const renderingDelayBuffer = isMobile ? 12 : 8; // milliseconds
    const adjustedCurrentTime = musicCurrentTime + renderingDelayBuffer;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    gameState.update(adjustedCurrentTime);

    const pointsToDraw = isStudioMode
      ? gameState.getPoints()
      : gameState.getActivePoints(adjustedCurrentTime);

    if (pointsToDraw.length === 0) {
      updateVisualEffects(ctx, visualEffectsRef, isMobile);
      return;
    }

    const nextPoint = gameState.getNextPoint();
    const nextGroupId = nextPoint?.groupId;

    if (pointsToDraw.length > 1) {
      drawGroupConnections(
        ctx,
        pointsToDraw,
        adjustedCurrentTime,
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

    // Draw timing indicator when next note is approaching
    if (!performanceMode && !isStudioMode) {
      const nextPoint = gameState.getNextPoint();
      if (nextPoint) {
        const timeToHit = nextPoint.time - adjustedCurrentTime;
        if (timeToHit > 0 && timeToHit <= 1000) { // Within 1 second
          drawTimingIndicator(ctx, nextPoint, timeToHit, canvas.width, canvas.height);
        }
      }
    }

    updateVisualEffects(ctx, visualEffectsRef, isMobile);

    if (!performanceMode) {
      drawFeverEffect(ctx, adjustedCurrentTime, combo, performanceMode);
    }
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
  canvasHeight: number
) => {
  const x = point.x * canvasWidth;
  const y = point.y * canvasHeight;

  // Calculate progress (0 to 1) as the note approaches
  const maxTime = 1000; // Max time for the indicator
  const progress = 1 - (timeToHit / maxTime);

  // Only show indicator when close to hitting time
  if (progress < 0.3) return; // Don't show until we're close enough

  // Draw a pulsing circle to indicate timing
  const baseRadius = 60; // Base radius for the indicator
  const pulseAmount = Math.sin(Date.now() * 0.01) * 3; // Pulsing effect
  const radius = baseRadius + pulseAmount + (progress * 20); // Grow as it approaches

  // Calculate opacity based on proximity to hit time
  let opacity = 0;
  if (timeToHit <= 300) { // Within 300ms of hitting
    opacity = 1 - (timeToHit / 300); // Fade in as we get closer
  } else if (timeToHit > 300 && timeToHit <= 600) {
    opacity = 0.3; // Medium opacity for medium timing
  } else if (timeToHit > 600 && timeToHit <= 1000) {
    opacity = 0.15; // Low opacity for early timing
  }

  // Draw pulsing outer ring
  ctx.save();
  ctx.globalAlpha = opacity * 0.6;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = '#FFD700'; // Gold color for good timing
  ctx.lineWidth = 3;
  ctx.stroke();

  // Draw inner timing zone indicators
  if (timeToHit <= 150) { // Perfect window
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.7, 0, Math.PI * 2);
    ctx.strokeStyle = '#00FF00'; // Green for perfect timing
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (timeToHit <= 300) { // Good window
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.7, 0, Math.PI * 2);
    ctx.strokeStyle = '#00BFFF'; // Blue for good timing
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.restore();
};
