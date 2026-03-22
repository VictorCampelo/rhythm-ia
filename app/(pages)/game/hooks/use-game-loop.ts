import { useGameAccess } from '@/hooks/use-game-access';
import { RefObject, useEffect } from 'react';
import { GameState } from '../../../lib/processing/game-processing/game-state';
import { ClickablePoint } from '../../../lib/types/game-canvas-types';
import { MusicPlayer } from '../../../lib/utils/music-player';
import { drawFeverEffect } from '../utils/draw-utils/draw-background';
import { cleanupDrawCaches, drawCircle } from '../utils/draw-utils/draw-circle';
import { drawGroupConnections } from '../utils/draw-utils/draw-connections';
import { drawCursorTrail } from '../utils/draw-utils/draw-cursor-trail';
import { updateFunEffects } from '../utils/draw-utils/draw-fun-effects';
import { updateVisualEffects } from '../utils/draw-utils/draw-visual-effects';
import { MousePosition, VisualEffects } from '../utils/types';

const getOptimalFPS = (): number => {
  if (typeof globalThis.window === 'undefined') return 60;
  const cores = navigator.hardwareConcurrency || 4;
  const memory = (navigator as { deviceMemory?: number }).deviceMemory || 4;
  if (cores <= 2 || memory <= 2) return 30;
  if (cores <= 4 || memory <= 4) return 45;
  return 60;
};

const TARGET_FPS = getOptimalFPS();
const FRAME_TIME = 1000 / TARGET_FPS;
/** How often (ms) to run draw-cache cleanup — outside the hot path. */
const CACHE_CLEANUP_INTERVAL_MS = 10_000;
let lastFrameTime = 0;

// Cache DPI value for performance
let cachedDpr = 1;
if (typeof globalThis.window !== 'undefined') {
  cachedDpr = Math.min(globalThis.window.devicePixelRatio || 1, 2);
}

export const useGameLoop = (
  gameState: GameState | null,
  musicPlayer: MusicPlayer | null,
  isPlaying: boolean,
  canvasRef: RefObject<HTMLCanvasElement | null>,
  visualEffectsRef: RefObject<VisualEffects>,
  _nextEffectId: RefObject<number>,
  isMobile: boolean,
  comboRef: RefObject<number>,
  _mousePosRef: RefObject<MousePosition>,
  performanceMode: boolean,
  animationFrameRef: RefObject<number | undefined>,
  isStudioMode?: boolean
) => {
  const { theme, shape } = useGameAccess();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', {
      alpha: true,
      desynchronized: true, // Reduces input latency
    });
    if (!canvas || !ctx || !gameState || !musicPlayer) return;

    // Cache cleanup runs every 10s — not on every animation frame (P4-QA-006)
    const cleanupIntervalId = setInterval(cleanupDrawCaches, CACHE_CLEANUP_INTERVAL_MS);

    const dpr = cachedDpr;
    const displayWidth = canvas.width / dpr;
    const displayHeight = canvas.height / dpr;

    const gameLoop = (timestamp: number) => {
      const deltaTime = timestamp - lastFrameTime;

      const adjustedFrameTime = isStudioMode ? FRAME_TIME : FRAME_TIME * 0.95;
      if (deltaTime < adjustedFrameTime && !isStudioMode) {
        animationFrameRef.current = requestAnimationFrame(gameLoop);
        return;
      }

      lastFrameTime = timestamp;

      const musicCurrentTime = isPlaying
        ? musicPlayer.getCurrentTime() * 1000
        : 0;

      const renderingDelayBuffer = isMobile ? 5 : 3;
      const adjustedCurrentTime = musicCurrentTime + renderingDelayBuffer;

      ctx.clearRect(0, 0, displayWidth, displayHeight);

      gameState.update(adjustedCurrentTime);

      const pointsToDraw = gameState.getActivePoints(adjustedCurrentTime);

      const themeColors = [
        theme.colors.circle,
        theme.colors.triangle,
        theme.colors.hexagon,
      ];
      for (const p of pointsToDraw) {
        p.color = themeColors[p.groupNumber % themeColors.length];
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
          _nextEffectId,
          visualEffectsRef,
          theme,
          isStudioMode
        );
      }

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
          theme,
          shape,
          isStudioMode,
          gameState.isSpecialModeActive()
        );
      }

      if (!isStudioMode) {
        const nextPoint = gameState.getNextPoint();
        if (nextPoint) {
          const timeToHit = nextPoint.time - adjustedCurrentTime;
          if (timeToHit > 0 && timeToHit <= 1000) {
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

      updateFunEffects(ctx, visualEffectsRef, isMobile, performanceMode);

      if (!performanceMode && !isMobile && !isStudioMode) {
        drawCursorTrail(ctx, visualEffectsRef, true);
      }

      if (!performanceMode) {
        drawFeverEffect(
          ctx,
          adjustedCurrentTime,
          comboRef.current,
          performanceMode
        );
        updateVisualEffects(ctx, visualEffectsRef, isMobile);
      }

      // Draw replay click indicators
      if (gameState.isInReplayMode()) {
        const replayClicks =
          gameState.getReplayClicksForVisualization(adjustedCurrentTime);
        for (const click of replayClicks) {
          const age = adjustedCurrentTime - click.time;
          const opacity = Math.max(0, 1 - age / 500); // Fade out over 500ms

          // Skip if too faded
          if (opacity <= 0) continue;

          const x = click.x * displayWidth;
          const y = click.y * displayHeight;
          const radius = Math.max(5, 15 + (age / 500) * 10); // Expand as it fades, minimum 5px

          ctx.save();
          ctx.globalAlpha = opacity;

          // Outer ring
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.strokeStyle = '#00FF00';
          ctx.lineWidth = 3;
          ctx.stroke();

          // Inner dot
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.fillStyle = '#00FF00';
          ctx.fill();

          ctx.restore();
        }
      }

      animationFrameRef.current = requestAnimationFrame(gameLoop);
    };

    animationFrameRef.current = requestAnimationFrame(gameLoop);

    return () => {
      clearInterval(cleanupIntervalId);
      if (animationFrameRef.current !== undefined) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = undefined;
      }
    };
  }, [
    isPlaying,
    isStudioMode,
    gameState,
    musicPlayer,
    isMobile,
    performanceMode,
  ]);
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
  const baseRadius = isMobile ? 32 : 48;
  const pulseAmount = Math.sin(Date.now() * 0.01) * (isMobile ? 1.5 : 2);
  const radius = baseRadius + pulseAmount + progress * (isMobile ? 10 : 15);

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
