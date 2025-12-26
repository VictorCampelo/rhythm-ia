import { RefObject } from 'react';
import { MusicPlayer } from '../../../lib/music-player';
import { GameState } from '../../../lib/processing/game-processing/game-state';
import { ClickablePoint } from '../../../lib/types/game-canvas-types';
import { drawFeverEffect } from '../utils/draw-utils/draw-background';
import { drawCircle } from '../utils/draw-utils/draw-circle';
import { drawGroupConnections } from '../utils/draw-utils/draw-connections';
import { updateVisualEffects } from '../utils/draw-utils/draw-visual-effects';
import { VisualEffects } from '../utils/types';

// FPS management - simplified for better performance
const TARGET_FPS = 60;
const FRAME_TIME = 1000 / TARGET_FPS;
let lastFrameTime = 0;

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
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;

  // Don't clear canvas at the start - let game loop handle it
  if (!gameState || !musicPlayer) return;

  const gameLoop = (timestamp: number) => {
    const deltaTime = timestamp - lastFrameTime;

    // Simple frame rate limiting
    if (deltaTime < FRAME_TIME && !isStudioMode) {
      animationFrameRef.current = requestAnimationFrame(gameLoop);
      return;
    }

    lastFrameTime = timestamp;

    // Get precise timing for better synchronization
    const musicCurrentTime = isPlaying
      ? musicPlayer.getCurrentTime() * 1000
      : 0;

    // Apply a small buffer to compensate for rendering delay
    // This helps align the visual elements with the audio
    const renderingDelayBuffer = isMobile ? 8 : 5; // Reduced delay for better sync
    const adjustedCurrentTime = musicCurrentTime + renderingDelayBuffer;

    // Clear canvas with background color
    ctx.fillStyle = '#1a1a2e'; // Dark background
    ctx.fillRect(0, 0, canvas.width, canvas.height);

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
        if (timeToHit > 0 && timeToHit <= 1000) { // Within 1 second
          // Simple timing indicator without DPI scaling
          drawTimingIndicator(ctx, nextPoint, timeToHit, canvas.width, canvas.height);
        }
      }
    }

    updateVisualEffects(ctx, visualEffectsRef, isMobile);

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
  canvasHeight: number
) => {
  // Simple timing indicator without DPI scaling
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