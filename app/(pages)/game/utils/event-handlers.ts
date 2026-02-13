import { RefObject } from 'react';
import { GameState } from '../../../lib/processing/game-processing/game-state';
import { NoteColorTheme } from '../../../lib/types/game-theme';
import { audioFeedback } from '../../../lib/utils/audio-feedback';
import { MusicPlayer } from '../../../lib/utils/music-player';
import { getCanvasCoordinates } from './canvas-coords';
import { addCursorTrailPoint } from './draw-utils/draw-cursor-trail';
import { triggerHitEffects } from './draw-utils/draw-fun-effects';
import { showHitEffect } from './draw-utils/draw-visual-effects';
import { HitEffectResult, MousePosition, VisualEffects } from './types';

// Cache DPI for performance - consistent with canvas-coords.ts
let cachedDpr = 1;
if (typeof window !== 'undefined') {
  cachedDpr = Math.min(window.devicePixelRatio || 1, 2);
}

const getHitColor = (accuracy: string): string => {
  switch (accuracy.toLowerCase()) {
    case 'perfect':
      return '#FFD700';
    case 'good':
      return '#32CD32';
    case 'ok':
      return '#1E90FF';
    default:
      return '#FFFFFF';
  }
};

export const handleMouseMove = (
  event: MouseEvent,
  canvasRef: RefObject<HTMLCanvasElement | null>,
  mousePosRef: RefObject<MousePosition>
) => {
  const canvas = canvasRef.current;
  if (!canvas) return;
  const coords = getCanvasCoordinates(event.clientX, event.clientY, canvas);
  if (coords) {
    mousePosRef.current = coords;
  }
};

/** Same as handleMouseMove but takes coords directly (for throttled handlers). */
export const handleMouseMoveCoords = (
  clientX: number,
  clientY: number,
  gameState: GameState | null,
  musicPlayer: MusicPlayer | null,
  isPlaying: boolean,
  canvasRef: RefObject<HTMLCanvasElement | null>,
  mousePosRef: RefObject<MousePosition>,
  visualEffectsRef?: RefObject<VisualEffects>,
  nextEffectId?: RefObject<number>,
  isMobile?: boolean,
  performanceMode?: boolean,
  t?: (key: string, namespace?: string) => string,
  onHit?: (accuracy: 'perfect' | 'good' | 'ok' | 'miss') => void
) => {
  const canvas = canvasRef.current;
  if (!canvas) return;
  const coords = getCanvasCoordinates(clientX, clientY, canvas);
  if (coords) {
    mousePosRef.current = coords;

    if (visualEffectsRef?.current && !visualEffectsRef.current.cursorTrail) {
      visualEffectsRef.current.cursorTrail = [];
    }
    if (visualEffectsRef?.current) {
      addCursorTrailPoint(visualEffectsRef, coords.x, coords.y);
    }
  }
};

export const handleCanvasClick = (
  x: number,
  y: number,
  gameState: GameState | null,
  musicPlayer: MusicPlayer | null,
  isPlaying: boolean,
  canvasRef: RefObject<HTMLCanvasElement | null>,
  visualEffectsRef: RefObject<VisualEffects>,
  nextEffectId: RefObject<number>,
  isMobile: boolean,
  performanceMode: boolean,
  t: (key: string, namespace?: string) => string,
  onHit?: (accuracy: 'perfect' | 'good' | 'ok' | 'miss') => void,
  theme?: NoteColorTheme
) => {
  if (!gameState || !musicPlayer || !isPlaying) return;
  const canvas = canvasRef.current;
  if (!canvas) return;

  // Use display dimensions (CSS pixels) for click handling
  // This matches the DPI-aware coordinate system used for rendering
  const displayWidth = canvas.width / cachedDpr;
  const displayHeight = canvas.height / cachedDpr;

  const currentTime = musicPlayer.getCurrentTime() * 1000;
  const result = gameState.handleClick(
    x,
    y,
    currentTime,
    displayWidth,
    displayHeight
  );

  if (result) {
    const hitEffect: HitEffectResult = {
      accuracy: result.accuracy,
      color: getHitColor(result.accuracy),
      x,
      y,
      isPerfect: result.accuracy === 'perfect',
      score: result.points,
      combo: gameState.getCombo(),
    };

    showHitEffect(
      hitEffect,
      visualEffectsRef,
      nextEffectId,
      isMobile,
      performanceMode,
      canvas
    );

    // Trigger new fun effects (flying scores, combo fire, etc.)
    triggerHitEffects(
      hitEffect,
      gameState.getCombo(),
      visualEffectsRef as any,
      nextEffectId as any,
      performanceMode
    );

    // Play audio feedback
    audioFeedback.playClickSound(theme?.soundSettings);

    // Add cursor trail point on hit to maintain visual effect
    addCursorTrailPoint(visualEffectsRef, x, y, result.color);

    // Defer health/UI callback to next frame to avoid click stutter from React re-render
    const accuracyForHealth =
      result.accuracy === 'early' ? 'miss' : result.accuracy;
    requestAnimationFrame(() => onHit?.(accuracyForHealth));
  } else {
    // Miss - no hit result
    // Add cursor trail point even on miss to maintain visual effect
    addCursorTrailPoint(visualEffectsRef, x, y, theme?.colors?.circle);
    requestAnimationFrame(() => onHit?.('miss'));
  }
};

export const handleClick = (
  event: React.MouseEvent<HTMLCanvasElement>,
  gameState: GameState | null,
  musicPlayer: MusicPlayer | null,
  isPlaying: boolean,
  canvasRef: RefObject<HTMLCanvasElement | null>,
  visualEffectsRef: RefObject<VisualEffects>,
  nextEffectId: RefObject<number>,
  isMobile: boolean,
  performanceMode: boolean,
  t: (key: string, namespace?: string) => string,
  onHit?: (accuracy: 'perfect' | 'good' | 'ok' | 'miss') => void,
  theme?: NoteColorTheme
) => {
  const canvas = canvasRef.current;
  if (!canvas) return;
  const coords = getCanvasCoordinates(event.clientX, event.clientY, canvas);
  if (!coords) return;

  // Defer full handling to next frame so the click handler returns immediately.
  // Reduces trackpad/mouse click stutter by not blocking the main thread.
  requestAnimationFrame(() => {
    handleCanvasClick(
      coords.x,
      coords.y,
      gameState,
      musicPlayer,
      isPlaying,
      canvasRef,
      visualEffectsRef,
      nextEffectId,
      isMobile,
      performanceMode,
      t,
      onHit,
      theme
    );
  });
};

export const handleTouch = (
  event: React.TouchEvent<HTMLCanvasElement>,
  gameState: GameState | null,
  musicPlayer: MusicPlayer | null,
  isPlaying: boolean,
  canvasRef: RefObject<HTMLCanvasElement | null>,
  visualEffectsRef: RefObject<VisualEffects>,
  nextEffectId: RefObject<number>,
  isMobile: boolean,
  performanceMode: boolean,
  t: (key: string, namespace?: string) => string,
  onHit?: (accuracy: 'perfect' | 'good' | 'ok' | 'miss') => void,
  theme?: NoteColorTheme
) => {
  event.preventDefault();
  if (event.touches.length > 0) {
    const touch = event.touches[0];
    const canvas = canvasRef.current;
    if (!canvas) return;

    const coords = getCanvasCoordinates(touch.clientX, touch.clientY, canvas);
    if (!coords) return;

    handleCanvasClick(
      coords.x,
      coords.y,
      gameState,
      musicPlayer,
      isPlaying,
      canvasRef,
      visualEffectsRef,
      nextEffectId,
      isMobile,
      performanceMode,
      t,
      onHit,
      theme
    );
  }
};

export const handleTouchMove = (
  event: React.TouchEvent<HTMLCanvasElement>,
  gameState: GameState | null,
  musicPlayer: MusicPlayer | null,
  isPlaying: boolean,
  canvasRef: RefObject<HTMLCanvasElement | null>,
  mousePosRef: RefObject<MousePosition>
) => {
  if (event.touches.length > 0) {
    const touch = event.touches[0];
    const canvas = canvasRef.current;
    if (!canvas) return;
    const coords = getCanvasCoordinates(touch.clientX, touch.clientY, canvas);
    if (coords) {
      mousePosRef.current = coords;
    }
  }
};

export const triggerSpaceClick = (
  mousePosRef: RefObject<MousePosition>,
  gameState: GameState | null,
  musicPlayer: MusicPlayer | null,
  isPlaying: boolean,
  canvasRef: RefObject<HTMLCanvasElement | null>,
  visualEffectsRef: RefObject<VisualEffects>,
  nextEffectId: RefObject<number>,
  isMobile: boolean,
  performanceMode: boolean,
  t: (key: string, namespace?: string) => string,
  onHit?: (accuracy: 'perfect' | 'good' | 'ok' | 'miss') => void,
  theme?: NoteColorTheme
) => {
  handleCanvasClick(
    mousePosRef.current.x,
    mousePosRef.current.y,
    gameState,
    musicPlayer,
    isPlaying,
    canvasRef,
    visualEffectsRef,
    nextEffectId,
    isMobile,
    performanceMode,
    t,
    onHit,
    theme
  );
};
