'use client';

import { getCanvasCoordinates } from '@/(pages)/game/utils/canvas-coords';
import {
  drawCircle,
  getBaseRadiusForPoint,
  getResponsiveScale,
} from '@/(pages)/game/utils/draw-utils/draw-circle';
import { drawGroupConnections } from '@/(pages)/game/utils/draw-utils/draw-connections';
import { updateVisualEffects } from '@/(pages)/game/utils/draw-utils/draw-visual-effects';
import { VisualEffects } from '@/(pages)/game/utils/types';
import {
  ClickablePoint,
  GenerationResult,
} from '@/lib/types/game-canvas-types';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

interface StudioCanvasProps {
  generationResult: GenerationResult;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  onPointPositionChange: (pointId: string, x: number, y: number) => void;
  onPointAdd?: (x: number, y: number, time: number) => void;
  onPointRemove?: (pointId: string) => void;
  editMode?: 'view' | 'add' | 'remove';
  viewMode?: 'all' | 'group';
  selectedGroupIndex?: number | null;
  selectedPointId?: string | null;
  isMobile?: boolean;
  showGrid?: boolean;
  onPointDurationChange: (pointId: string, duration: number) => void;
  onPointIntensityChange: (pointId: string, intensity: number) => void;
  onPointSelect?: (pointId: string | null) => void;
  isRegenerating?: boolean;
}

interface DragState {
  isDragging: boolean;
  draggedPoint: ClickablePoint | null;
  startX: number;
  startY: number;
}

export default function StudioCanvas({
  generationResult,
  audioRef,
  onPointPositionChange,
  onPointAdd,
  onPointRemove,
  editMode = 'view',
  viewMode = 'all',
  selectedGroupIndex = null,
  selectedPointId = null,
  isMobile = false,
  showGrid = true,
  onPointDurationChange,
  onPointIntensityChange,
  onPointSelect,
  isRegenerating = false,
}: StudioCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);
  const visualEffectsRef = useRef<VisualEffects>({
    texts: [],
    particles: [],
    shockwaves: [],
    ambientParticles: [],
    travelingParticles: [],
    flash: null,
    flyingScores: [],
    cursorTrail: [],
  });
  const nextEffectId = useRef(0);

  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    draggedPoint: null,
    startX: 0,
    startY: 0,
  });
  const dragPositionRef = useRef<{ x: number; y: number } | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(
    null
  );

  const drawBackground = useCallback(
    (ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D) => {
      const canvas = ctx.canvas;
      if (!canvas) return;

      const gradient = ctx.createLinearGradient(
        0,
        0,
        canvas.width,
        canvas.height
      );
      gradient.addColorStop(0, '#020617'); // slate-950
      gradient.addColorStop(1, '#0f172a'); // slate-900
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    },
    []
  );

  const drawGridLines = useCallback(
    (ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D) => {
      const canvas = ctx.canvas;
      if (!canvas) return;

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.lineWidth = 1;

      const gridSize = 40;
      ctx.beginPath();
      for (let x = 0; x <= canvas.width; x += gridSize) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
      }
      for (let y = 0; y <= canvas.height; y += gridSize) {
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
      }
      ctx.stroke();
    },
    []
  );

  const updateOffscreenCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (!offscreenCanvasRef.current) {
      offscreenCanvasRef.current = document.createElement('canvas');
    }

    const offscreen = offscreenCanvasRef.current;
    offscreen.width = canvas.width;
    offscreen.height = canvas.height;

    const ctx = offscreen.getContext('2d');
    if (!ctx) return;

    drawBackground(ctx);
    if (showGrid) {
      drawGridLines(ctx);
    }
  }, [drawBackground, drawGridLines, showGrid]);

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const container = canvas?.parentElement;
    if (canvas && container) {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = container.clientWidth * dpr;
      canvas.height = container.clientHeight * dpr;
      canvas.style.width = `${container.clientWidth}px`;
      canvas.style.height = `${container.clientHeight}px`;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.scale(dpr, dpr);
      }

      updateOffscreenCanvas();
    }
  }, [updateOffscreenCanvas]);

  useEffect(() => {
    resizeCanvas();
    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas();
    });

    const container = canvasRef.current?.parentElement;
    if (container) {
      resizeObserver.observe(container);
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, [resizeCanvas]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.code === 'Space' &&
        editMode === 'add' &&
        onPointAdd &&
        audioRef.current
      ) {
        event.preventDefault();
        const currentTime = audioRef.current.currentTime;

        // Use mouse position if available, otherwise center
        const x = mousePos?.x || 0.5;
        const y = mousePos?.y || 0.5;

        onPointAdd(x, y, currentTime);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [editMode, onPointAdd, audioRef, mousePos]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    // Throttle timeupdate to reduce re-renders
    let lastTimeUpdate = 0;
    const onTimeUpdate = () => {
      const now = performance.now();
      if (now - lastTimeUpdate > 16) {
        // ~60fps
        lastTimeUpdate = now;
        setCurrentTime(audio.currentTime * 1000);
      }
    };

    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onPause);
    audio.addEventListener('timeupdate', onTimeUpdate);

    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onPause);
      audio.removeEventListener('timeupdate', onTimeUpdate);
    };
  }, [audioRef]);

  const getActivePoints = useMemo((): ClickablePoint[] => {
    if (
      viewMode === 'group' &&
      selectedGroupIndex !== null &&
      generationResult.groups[selectedGroupIndex]
    ) {
      return generationResult.groups[selectedGroupIndex];
    }

    if (!isPlaying || viewMode === 'group') {
      return generationResult.points;
    }

    const APPEAR_WINDOW = 500;
    const OK_WINDOW = 900;
    const missFadeDuration = 1000;
    const totalWindow = APPEAR_WINDOW + OK_WINDOW + missFadeDuration;

    return generationResult.points.filter(point => {
      const timeDiff = point.time - currentTime;
      return timeDiff <= APPEAR_WINDOW && timeDiff >= -totalWindow;
    });
  }, [
    generationResult.points,
    generationResult.groups,
    currentTime,
    isPlaying,
    viewMode,
    selectedGroupIndex,
  ]);

  const findPointAtPosition = useCallback(
    (x: number, y: number): ClickablePoint | null => {
      const canvas = canvasRef.current;
      if (!canvas) return null;

      const normX = x / canvas.clientWidth;
      const normY = y / canvas.clientHeight;
      const hitRadius = 0.05;

      let closestPoint: ClickablePoint | null = null;
      let closestDistance = Infinity;

      for (const point of getActivePoints) {
        const distance = Math.hypot(normX - point.x, normY - point.y);
        if (distance < hitRadius && distance < closestDistance) {
          closestDistance = distance;
          closestPoint = point;
        }
      }

      return closestPoint;
    },
    [getActivePoints, editMode]
  );

  const handleMouseDown = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const coords = getCanvasCoordinates(event.clientX, event.clientY, canvas);
      if (!coords) return;

      const point = findPointAtPosition(coords.x, coords.y);

      if (editMode === 'remove' && point && onPointRemove) {
        onPointRemove(point.id);
        return;
      }

      if (editMode === 'add' && !point && onPointAdd && audioRef.current) {
        const normX = coords.x / canvas.clientWidth;
        const normY = coords.y / canvas.clientHeight;
        const currentTime = audioRef.current.currentTime;

        if (currentTime > 0 || audioRef.current.duration > 0) {
          onPointAdd(normX, normY, currentTime);
        }
        return;
      }

      if (editMode === 'view' && point) {
        if (onPointSelect) onPointSelect(point.id);

        setDragState({
          isDragging: false,
          draggedPoint: point,
          startX: coords.x,
          startY: coords.y,
        });
      } else if (editMode === 'view' && !point) {
        if (onPointSelect) onPointSelect(null);
      }
    },
    [findPointAtPosition, editMode, onPointRemove, onPointAdd, audioRef]
  );

  const handleMouseMove = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const coords = getCanvasCoordinates(event.clientX, event.clientY, canvas);
      if (!coords) return;

      setMousePos({
        x: coords.x / canvas.clientWidth,
        y: coords.y / canvas.clientHeight,
      });

      if (!dragState.draggedPoint || editMode !== 'view') return;

      if (!dragState.isDragging) {
        setDragState(prev => ({ ...prev, isDragging: true }));
      }

      const normX = Math.max(
        0.05,
        Math.min(0.95, coords.x / canvas.clientWidth)
      );
      const normY = Math.max(
        0.05,
        Math.min(0.95, coords.y / canvas.clientHeight)
      );

      dragPositionRef.current = { x: normX, y: normY };
    },
    [dragState.draggedPoint, editMode, dragState.isDragging]
  );

  const handleMouseUp = useCallback(() => {
    if (dragState.draggedPoint && dragPositionRef.current) {
      onPointPositionChange(
        dragState.draggedPoint.id,
        dragPositionRef.current.x,
        dragPositionRef.current.y
      );
    }

    setDragState({
      isDragging: false,
      draggedPoint: null,
      startX: 0,
      startY: 0,
    });
    dragPositionRef.current = null;
  }, [dragState.draggedPoint, onPointPositionChange]);

  const handleTouchStart = useCallback(
    (event: React.TouchEvent<HTMLCanvasElement>) => {
      event.preventDefault();
      const canvas = canvasRef.current;
      if (!canvas || event.touches.length !== 1) return;

      const touch = event.touches[0];
      const coords = getCanvasCoordinates(touch.clientX, touch.clientY, canvas);
      if (!coords) return;

      const point = findPointAtPosition(coords.x, coords.y);
      if (point) {
        setDragState({
          isDragging: false,
          draggedPoint: point,
          startX: coords.x,
          startY: coords.y,
        });
      }
    },
    [findPointAtPosition]
  );

  const handleTouchMove = useCallback(
    (event: React.TouchEvent<HTMLCanvasElement>) => {
      event.preventDefault();
      const canvas = canvasRef.current;
      if (!canvas || !dragState.draggedPoint || event.touches.length !== 1)
        return;

      const touch = event.touches[0];
      const coords = getCanvasCoordinates(touch.clientX, touch.clientY, canvas);
      if (!coords) return;

      if (!dragState.isDragging) {
        setDragState(prev => ({ ...prev, isDragging: true }));
      }

      const normX = Math.max(
        0.05,
        Math.min(0.95, coords.x / canvas.clientWidth)
      );
      const normY = Math.max(
        0.05,
        Math.min(0.95, coords.y / canvas.clientHeight)
      );

      dragPositionRef.current = { x: normX, y: normY };
    },
    [dragState.draggedPoint, dragState.isDragging]
  );

  const handleTouchEnd = useCallback(() => {
    if (dragState.draggedPoint && dragPositionRef.current) {
      onPointPositionChange(
        dragState.draggedPoint.id,
        dragPositionRef.current.x,
        dragPositionRef.current.y
      );
    }
    setDragState({
      isDragging: false,
      draggedPoint: null,
      startX: 0,
      startY: 0,
    });
    dragPositionRef.current = null;
  }, [dragState.draggedPoint, onPointPositionChange]);

  const drawStudioConnections = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const pointsToDraw = getActivePoints;
      if (!pointsToDraw) return;

      const visualPoints = pointsToDraw.map((p: ClickablePoint) =>
        dragState.draggedPoint?.id === p.id && dragPositionRef.current
          ? { ...p, x: dragPositionRef.current.x, y: dragPositionRef.current.y }
          : p
      );

      const APPEAR_WINDOW = 500;
      const OK_WINDOW = 900;

      if (visualPoints.length > 1) {
        drawGroupConnections(
          ctx,
          visualPoints,
          currentTime,
          APPEAR_WINDOW,
          OK_WINDOW,
          isMobile,
          false,
          nextEffectId,
          visualEffectsRef,
          {
            colors: {
              circle: '#ef4444',
              triangle: '#3b82f6',
              hexagon: '#10b981',
            },
          },
          !isPlaying
        );
      }
    },
    [
      currentTime,
      isMobile,
      isPlaying,
      nextEffectId,
      visualEffectsRef,
      getActivePoints,
      dragState.draggedPoint,
    ]
  );

  const getNextPoint = useCallback((): ClickablePoint | null => {
    return generationResult.points.find(point => !point.wasClicked) || null;
  }, [generationResult.points]);

  const drawPoints = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const pointsToDraw = getActivePoints;
      if (!pointsToDraw) return;

      const canvas = ctx.canvas;
      const dpr = window.devicePixelRatio || 1;
      const displayWidth = canvas.width / dpr;
      const displayHeight = canvas.height / dpr;
      const responsiveScale = getResponsiveScale(canvas.width, isMobile);

      // Draw Ghost Point in Add Mode
      if (editMode === 'add' && mousePos && !isPlaying) {
        ctx.save();
        ctx.globalAlpha = 0.4;
        ctx.beginPath();
        ctx.arc(
          mousePos.x * displayWidth,
          mousePos.y * displayHeight,
          20 * responsiveScale,
          0,
          Math.PI * 2
        );
        ctx.strokeStyle = '#818cf8'; // indigo-400
        ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.restore();
      }

      const visualPoints = pointsToDraw.map((p: ClickablePoint) =>
        dragState.draggedPoint?.id === p.id && dragPositionRef.current
          ? { ...p, x: dragPositionRef.current.x, y: dragPositionRef.current.y }
          : p
      );

      const nextPoint = getNextPoint();
      const nextGroupId = nextPoint?.groupId;

      const APPEAR_WINDOW = 500;
      const OK_WINDOW = 900;

      for (const point of visualPoints) {
        const baseRadius = getBaseRadiusForPoint(
          point,
          isMobile,
          responsiveScale
        );

        drawCircle(
          ctx,
          point,
          currentTime,
          APPEAR_WINDOW,
          OK_WINDOW,
          nextGroupId,
          isMobile,
          false,
          {
            colors: {
              circle: '#ef4444',
              triangle: '#3b82f6',
              hexagon: '#10b981',
            },
          },
          undefined,
          !isPlaying,
          false
        );
      }
    },
    [
      currentTime,
      isMobile,
      isPlaying,
      getActivePoints,
      getNextPoint,
      dragState.draggedPoint,
    ]
  );

  const getModeText = useCallback(() => {
    switch (editMode) {
      case 'add':
        return 'ADD MODE - Click to add point';
      case 'remove':
        return 'REMOVE MODE - Click point to delete';
      default:
        return 'VIEW MODE - Drag to move points';
    }
  }, [editMode]);

  const drawTimeIndicator = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      ctx.save();
      if (!ctx.canvas) return;

      const dpr = window.devicePixelRatio || 1;
      const displayWidth = ctx.canvas.width / dpr;
      const displayHeight = ctx.canvas.height / dpr;

      // Draw a subtle overlay for the info panel
      ctx.fillStyle = 'rgba(2, 6, 23, 0.6)'; // slate-950
      ctx.beginPath();
      ctx.roundRect(10, 10, 180, isPlaying ? 80 : 60, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.stroke();

      ctx.fillStyle = '#f8fafc'; // slate-50
      ctx.font = 'bold 12px Inter, system-ui, sans-serif';
      ctx.textAlign = 'left';

      let yOffset = 30;

      if (isPlaying) {
        ctx.fillStyle = '#818cf8'; // indigo-400
        ctx.fillText(`TIME: ${(currentTime / 1000).toFixed(2)}s`, 20, yOffset);
        yOffset += 20;
      }

      if (viewMode === 'group' && selectedGroupIndex !== null) {
        ctx.fillStyle = '#f8fafc';
        const groupInfo = `GROUP ${selectedGroupIndex + 1} / ${generationResult.groups.length}`;
        ctx.fillText(groupInfo, 20, yOffset);
        yOffset += 20;
      }

      ctx.fillStyle = '#94a3b8'; // slate-400
      ctx.font = '9px Inter, sans-serif';
      ctx.fillText(getModeText().toUpperCase(), 20, yOffset);
      ctx.restore();
    },
    [
      currentTime,
      isPlaying,
      viewMode,
      selectedGroupIndex,
      editMode,
      generationResult.groups.length,
      getModeText,
    ]
  );

  const lastRenderTime = useRef(0);
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const now = performance.now();
    const targetFps = isMobile ? 30 : 60;
    const frameTime = 1000 / targetFps;

    if (now - lastRenderTime.current < frameTime) {
      animationFrameRef.current = requestAnimationFrame(render);
      return;
    }

    lastRenderTime.current = now;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (
      offscreenCanvasRef.current &&
      offscreenCanvasRef.current.width > 0 &&
      offscreenCanvasRef.current.height > 0
    ) {
      const dpr = window.devicePixelRatio || 1;
      ctx.drawImage(
        offscreenCanvasRef.current,
        0,
        0,
        canvas.width,
        canvas.height,
        0,
        0,
        canvas.width / dpr,
        canvas.height / dpr
      );
    } else {
      drawBackground(ctx);
      if (showGrid) {
        drawGridLines(ctx);
      }
    }

    drawStudioConnections(ctx);
    drawPoints(ctx);
    updateVisualEffects(ctx, visualEffectsRef, isMobile);
    drawTimeIndicator(ctx);

    animationFrameRef.current = requestAnimationFrame(render);
  }, [
    isMobile,
    showGrid,
    drawBackground,
    drawGridLines,
    drawStudioConnections,
    drawPoints,
    drawTimeIndicator,
    visualEffectsRef,
  ]);

  useEffect(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    animationFrameRef.current = requestAnimationFrame(render);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [render]);

  const getCursorStyle = () => {
    switch (editMode) {
      case 'add':
        return 'cursor-crosshair';
      case 'remove':
        return 'cursor-not-allowed';
      default:
        return 'cursor-pointer';
    }
  };

  return (
    <div className='relative w-full h-full'>
      <canvas
        ref={canvasRef}
        className={`w-full h-full border rounded-lg touch-none ${getCursorStyle()}`}
        style={{ backgroundColor: '#0f0f23' }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      />
      {/* Loading Overlay */}
      {isRegenerating && (
        <div className='absolute inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-[2px] transition-all duration-300'>
          <div className='flex flex-col items-center gap-3 animate-in fade-in zoom-in-95 duration-300'>
            <div className='relative'>
              <div className='w-12 h-12 rounded-full border-4 border-slate-700/50 border-t-indigo-500 animate-spin'></div>
              <div className='absolute inset-0 flex items-center justify-center'>
                <div className='w-2 h-2 rounded-full bg-indigo-400 animate-pulse'></div>
              </div>
            </div>
            <div className='text-center'>
              <p className='text-white font-bold text-lg tracking-wider'>
                UPDATING
              </p>
              <p className='text-indigo-400 text-xs uppercase tracking-widest font-medium animate-pulse'>
                Recalculating Notes...
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
