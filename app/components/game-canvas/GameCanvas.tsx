"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { GameCanvasProps, VisualEffects, MousePosition } from "./types";
import { runGameLoop } from "./game-loop";
import {
  handleClick,
  handleTouch,
  handleMouseMove as handleGlobalMouseMove,
  triggerSpaceClick,
} from "./event-handlers";
import { ClickablePoint } from "@/lib/shared/types";
import { drawBackground, drawFeverEffect } from "./draw-utils/background";
import { drawCircle, drawGroupConnections } from "./draw-utils";
import { updateVisualEffects } from "./visual-effects";

export default function GameCanvas({
  gameState,
  musicPlayer,
  isPlaying,
  isMobile = false,
  combo = 0,
  performanceMode = false,
  artworkUrl = null,
  isDraggable = false,
  onPointDrag,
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

  const draggedPointRef = useRef<ClickablePoint | null>(null);
  const isDraggingRef = useRef(false);

  const drawStaticScene = useCallback(
    (showAllPoints: boolean) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx || !gameState || !musicPlayer) return;

      const musicCurrentTime = musicPlayer.getCurrentTime() * 1000;
      const appearTime = gameState.APPEAR_WINDOW;
      const hitWindow = gameState.OK_WINDOW;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawBackground(
        ctx,
        musicCurrentTime,
        combo,
        isMobile,
        performanceMode,
        artworkUrl
      );

      const pointsToDraw = showAllPoints
        ? gameState.getPoints()
        : gameState.getActivePoints(musicCurrentTime);
      const nextPoint = gameState.getNextPoint();
      const nextGroupId = nextPoint?.groupId;
      const nextGroupNumber = nextPoint?.groupNumber;

      if (pointsToDraw.length > 0) {
        const isEditing = showAllPoints;
        drawGroupConnections(
          ctx,
          pointsToDraw,
          musicCurrentTime,
          appearTime,
          hitWindow,
          isMobile,
          performanceMode,
          nextEffectId,
          visualEffectsRef,
          isEditing
        );
        for (const point of pointsToDraw) {
          drawCircle(
            ctx,
            point,
            musicCurrentTime,
            nextPoint,
            appearTime,
            hitWindow,
            nextGroupId,
            nextGroupNumber,
            isMobile,
            performanceMode,
            nextEffectId,
            visualEffectsRef,
            isEditing
          );
        }
      }

      updateVisualEffects(ctx, visualEffectsRef.current, isMobile);

      if (!performanceMode) {
        drawFeverEffect(ctx, musicCurrentTime, combo, performanceMode);
      }
    },
    [gameState, musicPlayer, combo, isMobile, performanceMode, artworkUrl]
  );

  const handleMouseDown = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      if (!isDraggable || !gameState) return;
      const canvas = canvasRef.current;
      if (!canvas) return;

      isDraggingRef.current = false;
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const canvasX = x * scaleX;
      const canvasY = y * scaleY;

      const points = gameState.getPoints();
      let closestPoint: ClickablePoint | null = null;
      let closestDistance = Infinity;
      const HIT_RADIUS = 30; // 30px hit radius

      for (const point of points) {
        const pX = point.x * canvas.width;
        const pY = point.y * canvas.height;
        const distance = Math.hypot(canvasX - pX, canvasY - pY);
        if (distance < closestDistance) {
          closestDistance = distance;
          closestPoint = point;
        }
      }

      if (closestPoint && closestDistance < HIT_RADIUS) {
        draggedPointRef.current = closestPoint;
        if (!isPlaying) {
          drawStaticScene(true);
        }
      }
    },
    [isDraggable, gameState, isPlaying, drawStaticScene]
  );

  const handleDragMove = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      const draggedPoint = draggedPointRef.current;
      if (!isDraggable || !draggedPoint || !gameState) return;
      const canvas = canvasRef.current;
      if (!canvas) return;

      isDraggingRef.current = true;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const x = (event.clientX - rect.left) * scaleX;
      const y = (event.clientY - rect.top) * scaleY;

      const normX = Math.max(0, Math.min(1, x / canvas.width));
      const normY = Math.max(0, Math.min(1, y / canvas.height));

      gameState.updatePointPosition(draggedPoint.id, normX, normY);

      if (!isPlaying) {
        drawStaticScene(true);
      }
    },
    [isDraggable, gameState, isPlaying, drawStaticScene]
  );

  const handleMouseUp = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      const draggedPoint = draggedPointRef.current;
      if (isDraggable && draggedPoint && isDraggingRef.current) {
        onPointDrag?.(draggedPoint.id, draggedPoint.x, draggedPoint.y);
        draggedPointRef.current = null;
        isDraggingRef.current = false;
        if (!isPlaying) {
          drawStaticScene(false);
        }
        return;
      }
      draggedPointRef.current = null;

      if (!isDraggingRef.current) {
        handleClick(
          event,
          gameState,
          musicPlayer,
          isPlaying,
          canvasRef,
          visualEffectsRef,
          nextEffectId,
          isMobile,
          performanceMode
        );
      }
      isDraggingRef.current = false;
    },
    [
      isDraggable,
      onPointDrag,
      gameState,
      musicPlayer,
      isPlaying,
      isMobile,
      performanceMode,
      drawStaticScene,
    ]
  );

  useEffect(() => {
    if (isDraggable && !isPlaying) {
      drawStaticScene(false);
    }
  }, [isDraggable, isPlaying, drawStaticScene, gameState]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resizeCanvas = () => {
      const container = canvas.parentElement;
      if (container) {
        const dpr = window.devicePixelRatio || 1;
        canvas.width = container.clientWidth * dpr;
        canvas.height = container.clientHeight * dpr;
      }
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    return () => window.removeEventListener("resize", resizeCanvas);
  }, []);

  useEffect(() => {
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
          performanceMode
        );
      }
    };
    const handleMouseMoveEvent = (e: MouseEvent) =>
      handleGlobalMouseMove(e, canvasRef, mousePosRef);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mousemove", handleMouseMoveEvent);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mousemove", handleMouseMoveEvent);
    };
  }, [isMobile, gameState, musicPlayer, isPlaying, performanceMode]);

  useEffect(() => {
    if (isPlaying) {
      runGameLoop(
        gameState,
        musicPlayer,
        isPlaying,
        canvasRef,
        visualEffectsRef,
        nextEffectId,
        isMobile,
        combo,
        performanceMode,
        animationFrameRef,
        undefined,
        artworkUrl
      );
    } else {
      if (animationFrameRef.current)
        cancelAnimationFrame(animationFrameRef.current);
    }
    return () => {
      if (animationFrameRef.current)
        cancelAnimationFrame(animationFrameRef.current);
    };
  }, [
    isPlaying,
    gameState,
    musicPlayer,
    isMobile,
    combo,
    performanceMode,
    artworkUrl,
  ]);

  const eventHandlers = isDraggable
    ? {
        onMouseDown: handleMouseDown,
        onMouseMove: handleDragMove,
        onMouseUp: handleMouseUp,
        onMouseLeave: handleMouseUp,
      }
    : isMobile
    ? {
        onTouchStart: (e: React.TouchEvent<HTMLCanvasElement>) =>
          handleTouch(
            e,
            gameState,
            musicPlayer,
            isPlaying,
            canvasRef,
            visualEffectsRef,
            nextEffectId,
            isMobile,
            performanceMode
          ),
      }
    : {};

  return (
    <div
      className={`relative w-full h-full ${
        !performanceMode
          ? "bg-gradient-to-br from-purple-900/20 via-blue-900/30 to-indigo-900/40 border-2 border-gradient-to-r from-purple-500/30 to-blue-500/30 shadow-2xl backdrop-blur-sm"
          : "bg-gray-900"
      } rounded-2xl overflow-hidden`}
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-pointer touch-none relative z-10"
        style={{ display: "block" }}
        onClick={
          isDraggable
            ? undefined
            : (e) =>
                handleClick(
                  e,
                  gameState,
                  musicPlayer,
                  isPlaying,
                  canvasRef,
                  visualEffectsRef,
                  nextEffectId,
                  isMobile,
                  performanceMode
                )
        }
        {...eventHandlers}
      />
    </div>
  );
}
