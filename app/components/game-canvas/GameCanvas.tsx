"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { GameCanvasProps, VisualEffects, MousePosition } from "./types";
import { runGameLoop } from "./game-loop";
import {
  handleClick,
  handleTouch,
  handleMouseMove,
  triggerSpaceClick,
} from "./event-handlers";

export default function GameCanvas({
  gameState,
  musicPlayer,
  isPlaying,
  isMobile = false,
  combo = 0,
  performanceMode = false,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);
  const nextFeedbackId = useRef(0);
  const mousePosRef = useRef<MousePosition>({ x: 0, y: 0 });

  // Visual effects state
  const visualEffectsRef = useRef<VisualEffects>({
    texts: [],
    particles: [],
    shockwaves: [],
    ambientParticles: [],
    travelingParticles: [],
    flash: null,
  });
  const nextEffectId = useRef(0);

  // Handle canvas resize
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      const container = canvas.parentElement;
      if (container) {
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
      }
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
    };
  }, []);

  // Handle keyboard and mouse events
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

    const handleMouseMoveEvent = (e: MouseEvent) => {
      handleMouseMove(e, canvasRef, mousePosRef);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mousemove", handleMouseMoveEvent);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mousemove", handleMouseMoveEvent);
    };
  }, [isMobile, gameState, musicPlayer, isPlaying, performanceMode]);

  // Start/stop game loop based on isPlaying state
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
        animationFrameRef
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
  }, [isPlaying, gameState, musicPlayer, isMobile, combo, performanceMode]);

  // Handle click/touch events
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
        performanceMode
      );
    },
    [gameState, musicPlayer, isPlaying, isMobile, performanceMode]
  );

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
        performanceMode
      );
    },
    [gameState, musicPlayer, isPlaying, isMobile, performanceMode]
  );

  const eventHandlers = isMobile
    ? { onTouchStart: handleTouchEvent }
    : { onClick: handleClickEvent };

  return (
    <div
      className={`relative w-full h-full ${
        !performanceMode
          ? "bg-gradient-to-br from-purple-900/20 via-blue-900/30 to-indigo-900/40 border-2 border-gradient-to-r from-purple-500/30 to-blue-500/30 shadow-2xl backdrop-blur-sm"
          : "bg-gray-900"
      } rounded-2xl overflow-hidden`}
      style={
        !performanceMode
          ? {
              boxShadow:
                "0 25px 50px -12px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1)",
            }
          : {}
      }
    >
      {!performanceMode && (
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-blue-500/5 pointer-events-none"></div>
      )}
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-pointer touch-none relative z-10"
        style={{ display: "block" }}
        {...eventHandlers}
      />
      {!performanceMode && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-4 left-4 w-2 h-2 bg-green-400 rounded-full animate-pulse opacity-60"></div>
          <div
            className="absolute top-4 right-4 w-2 h-2 bg-blue-400 rounded-full animate-pulse opacity-60"
            style={{ animationDelay: "0.5s" }}
          ></div>
          <div
            className="absolute bottom-4 left-4 w-2 h-2 bg-purple-400 rounded-full animate-pulse opacity-60"
            style={{ animationDelay: "1s" }}
          ></div>
          <div
            className="absolute bottom-4 right-4 w-2 h-2 bg-pink-400 rounded-full animate-pulse opacity-60"
            style={{ animationDelay: "1.5s" }}
          ></div>
        </div>
      )}
    </div>
  );
}
