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
  isStudioMode?: boolean,
  mouseTrailRef?: RefObject<Array<{ x: number; y: number; life: number }>>,
  cursorClickEffectsRef?: RefObject<Array<{ x: number; y: number; life: number; maxLife: number }>>,
  mousePosRef?: RefObject<{ x: number; y: number }>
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

    // Clear canvas with transparency (use display dimensions)
    ctx.clearRect(0, 0, displayWidth, displayHeight);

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

    // Draw mouse trail and cursor (no click effects for performance)
    if (!isStudioMode && !isMobile) {
      drawMouseTrail(ctx, mouseTrailRef, displayWidth, displayHeight);
      drawCursor(ctx, mousePosRef, displayWidth, displayHeight);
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

// Draw mouse trail effect - red laser style (solid lines, no bubbles)
const drawMouseTrail = (
  ctx: CanvasRenderingContext2D,
  mouseTrailRef: RefObject<Array<{ x: number; y: number; life: number }>> | undefined,
  displayWidth: number,
  displayHeight: number
) => {
  if (!mouseTrailRef?.current || mouseTrailRef.current.length === 0) return;

  ctx.save();
  
  // Update trail points (remove dead ones)
  for (let i = mouseTrailRef.current.length - 1; i >= 0; i--) {
    const point = mouseTrailRef.current[i];
    point.life--;
    
    if (point.life <= 0) {
      mouseTrailRef.current.splice(i, 1);
    }
  }
  
  // Draw solid red laser lines only (no bubbles/points) - subtle version
  if (mouseTrailRef.current.length > 1) {
    // Draw from oldest to newest for proper fade
    for (let i = 0; i < mouseTrailRef.current.length - 1; i++) {
      const point1 = mouseTrailRef.current[i];
      const point2 = mouseTrailRef.current[i + 1];
      const progress1 = point1.life / 25;
      const progress2 = point2.life / 25;
      const alpha = Math.min(progress1, progress2);
      
      // Outer glow (subtle red laser effect)
      ctx.globalAlpha = alpha * 0.15;
      ctx.strokeStyle = '#ff0000';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(point1.x, point1.y);
      ctx.lineTo(point2.x, point2.y);
      ctx.stroke();
      
      // Main subtle red laser line
      ctx.globalAlpha = alpha * 0.4;
      ctx.strokeStyle = '#ff3333';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(point1.x, point1.y);
      ctx.lineTo(point2.x, point2.y);
      ctx.stroke();
      
      // Inner subtle core
      ctx.globalAlpha = alpha * 0.5;
      ctx.strokeStyle = '#ff6666';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(point1.x, point1.y);
      ctx.lineTo(point2.x, point2.y);
      ctx.stroke();
    }
  }
  
  ctx.restore();
};

// Draw cursor at mouse position
const drawCursor = (
  ctx: CanvasRenderingContext2D,
  mousePosRef: RefObject<{ x: number; y: number }> | undefined,
  displayWidth: number,
  displayHeight: number
) => {
  if (!mousePosRef?.current) return;
  
  const { x, y } = mousePosRef.current;
  
  // Check if mouse is within canvas bounds
  if (x < 0 || x > displayWidth || y < 0 || y > displayHeight) return;
  
  ctx.save();
  
  // Draw cursor crosshair
  const crosshairSize = 8;
  const crosshairThickness = 2;
  const blueColor = '#4fc3f7';
  
  // Horizontal line
  ctx.strokeStyle = blueColor;
  ctx.lineWidth = crosshairThickness;
  ctx.beginPath();
  ctx.moveTo(x - crosshairSize, y);
  ctx.lineTo(x + crosshairSize, y);
  ctx.stroke();
  
  // Vertical line
  ctx.beginPath();
  ctx.moveTo(x, y - crosshairSize);
  ctx.lineTo(x, y + crosshairSize);
  ctx.stroke();
  
  // Center dot
  ctx.fillStyle = blueColor;
  ctx.beginPath();
  ctx.arc(x, y, 3, 0, Math.PI * 2);
  ctx.fill();
  
  // Outer glow circle
  ctx.strokeStyle = blueColor;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.arc(x, y, crosshairSize * 0.8, 0, Math.PI * 2);
  ctx.stroke();
  
  ctx.restore();
};

// Draw click effects (ripple) - support multiple simultaneous clicks
const drawClickEffects = (
  ctx: CanvasRenderingContext2D,
  cursorClickEffectsRef: RefObject<Array<{ x: number; y: number; life: number; maxLife: number }>> | undefined,
  displayWidth: number,
  displayHeight: number
) => {
  if (!cursorClickEffectsRef?.current || cursorClickEffectsRef.current.length === 0) return;
  
  // Update and draw all click effects
  for (let i = cursorClickEffectsRef.current.length - 1; i >= 0; i--) {
    const effect = cursorClickEffectsRef.current[i];
    effect.life--;
    
    if (effect.life <= 0) {
      cursorClickEffectsRef.current.splice(i, 1);
      continue;
    }
    
    const progress = 1 - effect.life / effect.maxLife;
    // Start larger and shrink to center - bigger overall
    const startRadius = 60; // Much larger start
    const endRadius = 5; // Smaller end (shrinks to center)
    const radius = startRadius - (startRadius - endRadius) * progress;
    const alpha = (1 - progress) * 0.8; // More visible
    
    ctx.save();
    
    // Outer glow ring
    ctx.globalAlpha = alpha * 0.4;
    ctx.strokeStyle = '#ff6b9d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(effect.x, effect.y, radius * 1.1, 0, Math.PI * 2);
    ctx.stroke();
    
    // Main outer ring
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#ff6b9d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(effect.x, effect.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    
    // Middle ring
    ctx.strokeStyle = '#ff88bb';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(effect.x, effect.y, radius * 0.75, 0, Math.PI * 2);
    ctx.stroke();
    
    // Inner bright ring
    ctx.strokeStyle = '#ffaacc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(effect.x, effect.y, radius * 0.5, 0, Math.PI * 2);
    ctx.stroke();
    
    // Center bright dot
    ctx.fillStyle = '#ff6b9d';
    ctx.globalAlpha = alpha * 1.2;
    ctx.beginPath();
    ctx.arc(effect.x, effect.y, 4, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
  }
};
