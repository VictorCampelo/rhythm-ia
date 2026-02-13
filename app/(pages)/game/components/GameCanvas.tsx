'use client';

import { getCanvasCoordinates } from '@/(pages)/game/utils/canvas-coords';
import {
  getBaseRadiusForPoint,
  getResponsiveScale,
} from '@/(pages)/game/utils/draw-utils/draw-circle';
import { addCursorTrailPoint } from '@/(pages)/game/utils/draw-utils/draw-cursor-trail';
import {
  handleClick,
  handleMouseMoveCoords,
  handleTouch,
  handleTouchMove,
  triggerSpaceClick,
} from '@/(pages)/game/utils/event-handlers';
import {
  GameCanvasProps,
  MousePosition,
  VisualEffects,
} from '@/(pages)/game/utils/types';
import { useGameAccess } from '@/contexts/GameAccessContext';
import { useIntl } from '@/providers/IntlProvider';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useGameLoop } from '../hooks/use-game-loop';
import AudioBarsBackground from './AudioBarsBackground';

export default function GameCanvas({
  gameState,
  musicPlayer,
  isPlaying,
  isMobile = false,
  combo = 0,
  performanceMode = false,
  artworkUrl = null,
  isStudioMode = false,
  onHit,
}: GameCanvasProps) {
  const { t } = useIntl();
  const { theme } = useGameAccess();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);
  const mousePosRef = useRef<MousePosition>({ x: 0, y: 0 });
  const visualEffectsRef = useRef<VisualEffects>({
    texts: [],
    particles: [],
    shockwaves: [],
    ambientParticles: [],
    travelingParticles: [],
    flash: null,
    // New fun effects
    flyingScores: [],
    cursorTrail: [],
  });
  const nextEffectId = useRef(0);
  const lastTrailPointTime = useRef(0);
  const TRAIL_THROTTLE_MS = 16;

  const [autoPerformanceMode] = useState(false);
  const effectivePerformanceMode = performanceMode || autoPerformanceMode;

  const draggedPointRef = useRef<any>(null);
  const isDraggingRef = useRef(false);
  const lastMouseRef = useRef({ clientX: 0, clientY: 0 });
  const mouseRafRef = useRef<number | null>(null);

  const gameStateRef = useRef(gameState);
  const musicPlayerRef = useRef(musicPlayer);
  const isPlayingRef = useRef(isPlaying);
  const effectivePerformanceModeRef = useRef(effectivePerformanceMode);
  const artworkUrlRef = useRef(artworkUrl);
  const isStudioModeRef = useRef(isStudioMode);
  const comboRef = useRef(combo);

  useEffect(() => {
    gameStateRef.current = gameState;
    musicPlayerRef.current = musicPlayer;
    isPlayingRef.current = isPlaying;
    effectivePerformanceModeRef.current = effectivePerformanceMode;
    artworkUrlRef.current = artworkUrl;
    isStudioModeRef.current = isStudioMode;
    comboRef.current = combo;
  }, [
    gameState,
    musicPlayer,
    isPlaying,
    effectivePerformanceMode,
    artworkUrl,
    isStudioMode,
    combo,
  ]);

  const handleStudioMouseDown = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      if (!isStudioMode || isPlaying || !gameState || !canvasRef.current)
        return;

      const canvas = canvasRef.current;
      const coords = getCanvasCoordinates(event.clientX, event.clientY, canvas);
      if (!coords) return;
      const { x: canvasX, y: canvasY } = coords;

      const responsiveScale = getResponsiveScale(canvas.width, isMobile);

      let closestPoint = null;
      let closestDistance = Infinity;

      for (const point of gameState.getPoints()) {
        // Simple coordinate calculation without DPI scaling
        const pointX = point.x * canvas.width;
        const pointY = point.y * canvas.height;
        const distance = Math.hypot(canvasX - pointX, canvasY - pointY);

        if (distance < closestDistance) {
          closestDistance = distance;
          closestPoint = point;
        }
      }

      const hitRadius =
        closestPoint != null
          ? getBaseRadiusForPoint(closestPoint, isMobile, responsiveScale) * 1.2
          : 0;
      if (closestPoint && closestDistance < hitRadius) {
        draggedPointRef.current = closestPoint;
        isDraggingRef.current = false;
      }
    },
    [isStudioMode, isPlaying, gameState, isMobile]
  );

  const handleStudioMouseMove = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      if (
        !isStudioMode ||
        !draggedPointRef.current ||
        !gameState ||
        !canvasRef.current
      )
        return;

      isDraggingRef.current = true;
      const canvas = canvasRef.current;
      const coords = getCanvasCoordinates(event.clientX, event.clientY, canvas);
      if (!coords) return;
      const { x: canvasX, y: canvasY } = coords;

      const normX = Math.max(0, Math.min(1, canvasX / canvas.width));
      const normY = Math.max(0, Math.min(1, canvasY / canvas.height));

      gameState.updatePointPosition(draggedPointRef.current.id, normX, normY);
    },
    [isStudioMode, gameState]
  );

  const handleClickEvent = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      handleClick(
        event,
        gameState,
        musicPlayer,
        isPlayingRef.current,
        canvasRef,
        visualEffectsRef,
        nextEffectId,
        isMobile,
        effectivePerformanceModeRef.current,
        t,
        onHit,
        theme
      );
    },
    [gameState, musicPlayer, isMobile, t, onHit, theme]
  );

  const handleStudioMouseUp = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      if (isDraggingRef.current && draggedPointRef.current) {
        // Studio mode point update
      } else if (!isDraggingRef.current) {
        handleClickEvent(event);
      }

      draggedPointRef.current = null;
      isDraggingRef.current = false;
    },
    [handleClickEvent]
  );

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const container = canvas?.parentElement;
    if (canvas && container) {
      const rect = container.getBoundingClientRect();

      // Get device pixel ratio for high-DPI displays (Retina, mobile screens, etc.)
      // Cap at 3 to avoid excessive memory usage on ultra-high DPI devices
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      // Set the actual canvas resolution (internal pixels)
      // This creates a higher resolution canvas for crisp rendering
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);

      // Scale the canvas back down via CSS to fit the container
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;

      // Scale the context to match the DPI
      const ctx = canvas.getContext('2d', {
        alpha: true,
        desynchronized: true, // Reduces latency for animations
      });
      if (ctx) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.scale(dpr, dpr);

        // Enable image smoothing for better quality gradients
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
      }
    }
  }, []);

  useEffect(() => {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [resizeCanvas]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || isMobile) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'KeyA' || e.code === 'KeyS') {
        e.preventDefault();
        // Prevent multiple clicks from key repeat
        if (e.repeat) return;

        // Defer to next frame so keydown returns immediately (avoids trackpad+space stutter)
        requestAnimationFrame(() => {
          triggerSpaceClick(
            mousePosRef,
            gameState,
            musicPlayer,
            isPlaying,
            canvasRef,
            visualEffectsRef,
            nextEffectId,
            isMobile,
            effectivePerformanceMode,
            t,
            onHit,
            theme
          );
        });
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      lastMouseRef.current = { clientX: e.clientX, clientY: e.clientY };
      if (mouseRafRef.current !== null) return;
      mouseRafRef.current = requestAnimationFrame(() => {
        mouseRafRef.current = null;
        const { clientX, clientY } = lastMouseRef.current;
        handleMouseMoveCoords(
          clientX,
          clientY,
          gameState,
          musicPlayer,
          isPlaying,
          canvasRef,
          mousePosRef,
          visualEffectsRef,
          nextEffectId,
          isMobile,
          effectivePerformanceMode,
          t,
          onHit
        );
      });
    };

    globalThis.addEventListener('keydown', handleKeyDown);
    if (!isStudioMode) {
      globalThis.addEventListener('mousemove', handleMouseMove, {
        passive: true,
      });
    }

    return () => {
      globalThis.removeEventListener('keydown', handleKeyDown);
      if (!isStudioMode) {
        globalThis.removeEventListener('mousemove', handleMouseMove);
      }
      if (mouseRafRef.current !== null) {
        cancelAnimationFrame(mouseRafRef.current);
      }
    };
  }, [
    isMobile,
    gameState,
    musicPlayer,
    isPlaying,
    effectivePerformanceMode,
    isStudioMode,
    onHit,
    t,
    theme,
  ]);

  useGameLoop(
    gameState,
    musicPlayer,
    isPlaying || isStudioMode ? isPlaying : false,
    canvasRef,
    visualEffectsRef,
    nextEffectId,
    isMobile,
    comboRef,
    mousePosRef,
    effectivePerformanceMode,
    animationFrameRef,
    isStudioMode
  );

  const handleTouchEvent = useCallback(
    (event: React.TouchEvent<HTMLCanvasElement>) => {
      handleTouch(
        event,
        gameState,
        musicPlayer,
        isPlayingRef.current,
        canvasRef,
        visualEffectsRef,
        nextEffectId,
        isMobile,
        effectivePerformanceModeRef.current,
        t,
        onHit,
        theme
      );
    },
    [gameState, musicPlayer, isMobile, t, onHit, theme]
  );

  const handleTouchMoveEvent = useCallback(
    (event: React.TouchEvent<HTMLCanvasElement>) => {
      handleTouchMove(
        event,
        gameState,
        musicPlayer,
        isPlayingRef.current,
        canvasRef,
        mousePosRef
      );
    },
    [gameState, musicPlayer]
  );

  const mouseHandlers = useMemo(() => {
    if (isMobile || isStudioMode) return {};

    return {
      onMouseDown: handleClickEvent,
      onMouseMove: (e: any) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const coords = getCanvasCoordinates(
          e.nativeEvent.clientX,
          e.nativeEvent.clientY,
          canvas
        );
        if (coords) {
          mousePosRef.current = coords;

          const now = performance.now();
          if (now - lastTrailPointTime.current >= TRAIL_THROTTLE_MS) {
            if (visualEffectsRef?.current) {
              if (!visualEffectsRef.current.cursorTrail) {
                visualEffectsRef.current.cursorTrail = [];
              }
              addCursorTrailPoint(visualEffectsRef, coords.x, coords.y);
              lastTrailPointTime.current = now;
            }
          }
        }
      },
    };
  }, [isMobile, isStudioMode, handleClickEvent, visualEffectsRef]);

  const eventHandlers = useMemo(() => {
    if (isMobile) {
      return {
        onTouchStart: handleTouchEvent,
        onTouchMove: handleTouchMoveEvent,
      };
    }
    if (isStudioMode) {
      return {
        onMouseDown: handleStudioMouseDown,
        onMouseMove: handleStudioMouseMove,
        onMouseUp: handleStudioMouseUp,
        onMouseLeave: handleStudioMouseUp,
      };
    }
    return mouseHandlers;
  }, [
    isMobile,
    isStudioMode,
    handleTouchEvent,
    handleTouchMoveEvent,
    handleStudioMouseDown,
    handleStudioMouseMove,
    handleStudioMouseUp,
    handleClickEvent,
    visualEffectsRef,
  ]);

  const audioRef = useRef<HTMLAudioElement>(
    musicPlayer?.getAudioElement() || ({} as HTMLAudioElement)
  );

  return (
    <div className='relative w-full h-full rounded-2xl overflow-hidden'>
      <AudioBarsBackground
        isPlaying={isPlaying}
        peaks={
          gameState?.getPoints().map(p => ({
            time: p.time / 1000,
            strength: Math.min(1, p.intensity || 0.5),
          })) || []
        }
        currentTime={musicPlayer?.getCurrentTime() || 0}
        performanceMode={effectivePerformanceMode}
        audioRef={audioRef}
      />
      <canvas
        ref={canvasRef}
        className='w-full h-full cursor-pointer touch-none relative z-10'
        style={{ display: 'block', backgroundColor: 'transparent' }}
        {...eventHandlers}
      />
    </div>
  );
}
