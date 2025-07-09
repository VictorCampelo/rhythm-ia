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
import { preloadBackgroundImage } from "./draw-utils/draw-background";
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
        isPlayingRef.current,
        canvasRef,
        visualEffectsRef,
        nextEffectId,
        isMobile,
        effectivePerformanceModeRef.current
      );
    },
    [gameState, musicPlayer, isMobile]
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

  // Referência para controlar se o loop já está em execução com as mesmas condições
  const isLoopRunningRef = useRef<string | null>(null);
  // Referência para controle do preload
  const isPreloadingRef = useRef(false);
  // Referências para evitar re-renderizações por mudança de props
  const gameStateRef = useRef(gameState);
  const musicPlayerRef = useRef(musicPlayer);
  const isPlayingRef = useRef(isPlaying);
  const effectivePerformanceModeRef = useRef(effectivePerformanceMode);
  const artworkUrlRef = useRef(artworkUrl);
  const isStudioModeRef = useRef(isStudioMode);
  
  // Atualiza as refs quando as props mudam
  useEffect(() => {
    gameStateRef.current = gameState;
    musicPlayerRef.current = musicPlayer;
    isPlayingRef.current = isPlaying;
    effectivePerformanceModeRef.current = effectivePerformanceMode;
    artworkUrlRef.current = artworkUrl;
    isStudioModeRef.current = isStudioMode;
  }, [gameState, musicPlayer, isPlaying, effectivePerformanceMode, artworkUrl, isStudioMode]);
  
  useEffect(() => {
    // Armazena os valores atuais para referência dentro da closure
    const currentArtworkUrl = artworkUrl;
    const shouldLoop = isPlaying || isStudioMode;
    const loopConditions = `${isPlaying}-${isStudioMode}-${isMobile}`;
    
    // Cancela o loop anterior se existir
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = undefined;
    }
    
    if (!shouldLoop) {
      isLoopRunningRef.current = null;
      return;
    }
    
    // Se o loop já está rodando com as mesmas condições, não reinicia
    if (isLoopRunningRef.current && isLoopRunningRef.current === loopConditions) {
      return;
    }
    
    // Marca que estamos iniciando um loop com estas condições
    isLoopRunningRef.current = loopConditions;
    
    // Função para iniciar o game loop
    const startGameLoop = () => {
      // Verificamos se ainda estamos nas mesmas condições de loop
      if (isLoopRunningRef.current !== loopConditions) return;
      
      // Iniciamos o loop no próximo ciclo de eventos para evitar rerender imediato
      requestAnimationFrame(() => {
        if (isLoopRunningRef.current !== loopConditions) return;
        
        runGameLoop(
          gameStateRef.current,
          musicPlayerRef.current,
          isPlayingRef.current,
          canvasRef,
          visualEffectsRef,
          nextEffectId,
          isMobile,
          combo,
          effectivePerformanceModeRef.current,
          animationFrameRef,
          frameTimeRef,
          artworkUrlRef.current,
          draggedPointRef.current,
          isStudioModeRef.current
        );
      });
    };
    
    // Se há uma URL de artwork, fazemos o preload antes de iniciar o loop
    if (currentArtworkUrl && !isPreloadingRef.current) {
      console.log(`Preloading background image: ${currentArtworkUrl}`);
      isPreloadingRef.current = true;
      
      preloadBackgroundImage(currentArtworkUrl)
        .then((image) => {
          console.log(`Successfully preloaded image: ${currentArtworkUrl}`);
          isPreloadingRef.current = false;
          if (isLoopRunningRef.current === loopConditions) {
            startGameLoop();
          }
        })
        .catch((error) => {
          console.error(`Error preloading image: ${error.message}`);
          isPreloadingRef.current = false;
          // Mesmo com erro, iniciamos o loop, apenas não teremos o background
          if (isLoopRunningRef.current === loopConditions) {
            startGameLoop();
          }
        });
    } else {
      // Sem artwork ou já em preloading, apenas inicia o loop
      startGameLoop();
    }
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = undefined;
      }
    };
  }, [
    // Mantemos apenas propriedades estáveis como dependências
    // para evitar reinicializar o loop desnecessariamente
    isPlaying,
    isStudioMode,
    isMobile,
  ]);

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
        effectivePerformanceModeRef.current
      );
    },
    [gameState, musicPlayer, isMobile]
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
      className={`relative w-full h-full ${
        !effectivePerformanceMode
          ? "bg-gradient-to-br from-purple-900/20 via-blue-900/30 to-indigo-900/40 border-2 border-gradient-to-r from-purple-500/30 to-blue-500/30 shadow-2xl backdrop-blur-sm"
          : "bg-gray-900"
      } rounded-2xl overflow-hidden`}
    >
      {!effectivePerformanceMode && (
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-blue-500/5 pointer-events-none"></div>
      )}
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-pointer touch-none relative z-10"
        style={{ display: "block" }}
        {...eventHandlers}
      />
    </div>
  );
}
