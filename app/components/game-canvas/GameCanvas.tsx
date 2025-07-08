"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { GameCanvasProps, VisualEffects, MousePosition } from "./utils/types";
import { runGameLoop } from "./game-loop";
import {
  handleClick,
  handleTouch,
  handleMouseMove as handleGlobalMouseMove,
  triggerSpaceClick,
} from "./utils/event-handlers";
import {
  getResponsiveScale,
  MOBILE_BASE_RADIUS,
  DESKTOP_BASE_RADIUS,
} from "./draw-utils/draw-circle";
import { getCanvasCoordinates } from "./utils/canvas-coords";

export default function GameCanvas({
  gameState,
  musicPlayer,
  isPlaying,
  isMobile = false,
  combo = 0,
  performanceMode = false,
  artworkUrl = null,
  isStudioMode = false,
  onPointUpdate,
}: GameCanvasProps) {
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
  });
  const nextEffectId = useRef(0);
  const frameTimeRef = useRef<number[]>([]);
  const [autoPerformanceMode, setAutoPerformanceMode] = useState(false);
  const effectivePerformanceMode = performanceMode || autoPerformanceMode;

  // Refs for props that change frequently to avoid re-triggering useEffect
  const comboRef = useRef(combo);
  useEffect(() => { comboRef.current = combo; }, [combo]);

  const artworkUrlRef = useRef(artworkUrl);
  useEffect(() => { artworkUrlRef.current = artworkUrl; }, [artworkUrl]);

  const draggedPointRef = useRef<any>(null);
  const isDraggingRef = useRef(false);

  const handleStudioMouseDown = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      if (!isStudioMode || isPlaying || !gameState || !canvasRef.current) return;

      const canvas = canvasRef.current;
      const coords = getCanvasCoordinates(event.clientX, event.clientY, canvas);
      if (!coords) return;
      const { x: canvasX, y: canvasY } = coords;

      const responsiveScale = getResponsiveScale(canvas.width, isMobile);
      const baseRadius = (isMobile ? MOBILE_BASE_RADIUS : DESKTOP_BASE_RADIUS) * responsiveScale;
      const hitRadius = baseRadius * 1.2;

      let closestPoint = null;
      let closestDistance = Infinity;

      for (const point of gameState.getPoints()) {
        const pointX = point.x * canvas.width;
        const pointY = point.y * canvas.height;
        const distance = Math.hypot(canvasX - pointX, canvasY - pointY);

        if (distance < closestDistance) {
          closestDistance = distance;
          closestPoint = point;
        }
      }

      if (closestPoint && closestDistance < hitRadius) {
        draggedPointRef.current = closestPoint;
        isDraggingRef.current = false;
      }
    },
    [isStudioMode, isPlaying, gameState, isMobile]
  );

  const handleStudioMouseMove = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      if (!isStudioMode || !draggedPointRef.current || !gameState || !canvasRef.current) return;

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
        isPlaying,
        canvasRef,
        visualEffectsRef,
        nextEffectId,
        isMobile,
        effectivePerformanceMode
      );
    },
    [gameState, musicPlayer, isPlaying, isMobile, effectivePerformanceMode]
  );

  const handleStudioMouseUp = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      if (isDraggingRef.current && draggedPointRef.current) {
        onPointUpdate?.(draggedPointRef.current.id, draggedPointRef.current.x, draggedPointRef.current.y);
      } else if (!isDraggingRef.current) {
        handleClickEvent(event);
      }

      draggedPointRef.current = null;
      isDraggingRef.current = false;
    },
    [onPointUpdate, handleClickEvent]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      const container = canvas.parentElement;
      if (container) {
        const renderScale = 0.78;
        canvas.width = container.clientWidth * renderScale;
        canvas.height = container.clientHeight * renderScale;
      }
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [performanceMode, autoPerformanceMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (isMobile) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        triggerSpaceClick(
          mousePosRef,
          gameState,
          musicPlayer,
          isPlaying,
          canvasRef,
          visualEffectsRef,
          nextEffectId,
          isMobile,
          effectivePerformanceMode
        );
      }
    };

    const handleMouseMove = (e: MouseEvent) => handleGlobalMouseMove(e, canvasRef, mousePosRef);
    window.addEventListener("keydown", handleKeyDown);
    if (!isStudioMode) {
      window.addEventListener("mousemove", handleMouseMove);
    }

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (!isStudioMode) {
        window.removeEventListener("mousemove", handleMouseMove);
      }
    };
  }, [isMobile, gameState, musicPlayer, isPlaying, effectivePerformanceMode, isStudioMode]);

  useEffect(() => {
    const shouldLoop = isPlaying || isStudioMode;
    if (shouldLoop) {
      runGameLoop(
        gameState,
        musicPlayer,
        isPlaying,
        canvasRef,
        visualEffectsRef,
        nextEffectId,
        isMobile,
        comboRef, // Pass ref instead of value
        effectivePerformanceMode,
        animationFrameRef,
        frameTimeRef,
        artworkUrlRef, // Pass ref instead of value
        draggedPointRef,
        isStudioMode
      );
    } else {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [
    isPlaying,
    gameState,
    musicPlayer,
    isMobile,
    effectivePerformanceMode,
    isStudioMode,
  ]);

  const handleTouchEvent = useCallback(
    (event: React.TouchEvent<HTMLCanvasElement>) => {
      handleTouch(
        event,
        gameState,
        musicPlayer,
        isPlaying,
        canvasRef,
        visualEffectsRef,
        nextEffectId,
        isMobile,
        effectivePerformanceMode
      );
    },
    [gameState, musicPlayer, isPlaying, isMobile, effectivePerformanceMode]
  );

  const eventHandlers = isMobile
    ? { onTouchStart: handleTouchEvent }
    : isStudioMode
    ? {
        onMouseDown: handleStudioMouseDown,
        onMouseMove: handleStudioMouseMove,
        onMouseUp: handleStudioMouseUp,
        onMouseLeave: handleStudioMouseUp,
      }
    : { onClick: handleClickEvent };

  return (
    <div
      className={`relative w-full h-full rounded-2xl overflow-hidden transition-colors duration-500 ${
        !effectivePerformanceMode
          ? "bg-gray-900/50 backdrop-blur-md border border-white/10"
          : "bg-black"
      }`}
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-pointer touch-none relative z-10"
        style={{ display: "block" }}
        {...eventHandlers}
      />
    </div>
  );
}
