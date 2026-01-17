'use client';

import { getCanvasCoordinates } from '@/(pages)/game/utils/canvas-coords';
import { drawCircle } from '@/(pages)/game/utils/draw-utils/draw-circle';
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
  isMobile?: boolean;
  showGrid?: boolean;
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
  isMobile = false,
  showGrid = true,
}: StudioCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);
  const visualEffectsRef = useRef<VisualEffects>({
    texts: [],
    particles: [],
    shockwaves: [],
    ambientParticles: [],
    travelingParticles: [],
    flash: null,
    flyingScores: [],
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

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const container = canvas?.parentElement;
    if (canvas && container) {
      const renderScale = isMobile ? 0.65 : 0.78;
      canvas.width = container.clientWidth * renderScale;
      canvas.height = container.clientHeight * renderScale;
    }
  }, [isMobile]);

  useEffect(() => {
    resizeCanvas();
    // Use ResizeObserver instead of window resize for better performance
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

    const APPEAR_WINDOW = 1200;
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

        // Only allow adding points if audio is loaded and has duration
        if (currentTime > 0 || audioRef.current.duration > 0) {
          onPointAdd(normX, normY, currentTime);
        }
        return;
      }

      if (editMode === 'view' && point) {
        setDragState({
          isDragging: false,
          draggedPoint: point,
          startX: coords.x,
          startY: coords.y,
        });
      }
    },
    [findPointAtPosition, editMode, onPointRemove, onPointAdd, audioRef]
  );

  const handleMouseMove = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas || !dragState.draggedPoint || editMode !== 'view') return;

      const coords = getCanvasCoordinates(event.clientX, event.clientY, canvas);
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

  const drawBackground = useCallback((ctx: CanvasRenderingContext2D) => {
    const canvas = ctx.canvas;
    if (!canvas) return;

    const gradient = ctx.createLinearGradient(
      0,
      0,
      canvas.width,
      canvas.height
    );
    gradient.addColorStop(0, '#0f0f23');
    gradient.addColorStop(1, '#1a1a2e');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const drawGridLines = useCallback((ctx: CanvasRenderingContext2D) => {
    const canvas = ctx.canvas;
    if (!canvas) return;

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;

    const gridSize = 50;
    for (let x = 0; x <= canvas.width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }

    for (let y = 0; y <= canvas.height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
  }, []);

  const drawStudioConnections = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const pointsToDraw = getActivePoints;
      if (!pointsToDraw) return;

      const visualPoints = pointsToDraw.map((p: ClickablePoint) =>
        dragState.draggedPoint?.id === p.id && dragPositionRef.current
          ? { ...p, x: dragPositionRef.current.x, y: dragPositionRef.current.y }
          : p
      );

      const APPEAR_WINDOW = 1200;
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

      const visualPoints = pointsToDraw.map((p: ClickablePoint) =>
        dragState.draggedPoint?.id === p.id && dragPositionRef.current
          ? { ...p, x: dragPositionRef.current.x, y: dragPositionRef.current.y }
          : p
      );

      const nextPoint = getNextPoint();
      const nextGroupId = nextPoint?.groupId;

      const APPEAR_WINDOW = 1200;
      const OK_WINDOW = 900;

      for (const point of visualPoints) {
        drawCircle(
          ctx,
          point,
          currentTime,
          APPEAR_WINDOW,
          OK_WINDOW,
          nextGroupId,
          isMobile,
          false,
          !isPlaying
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

      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.font = '16px Arial';
      ctx.textAlign = 'left';

      let yOffset = 30;

      if (isPlaying) {
        ctx.fillText(`Time: ${(currentTime / 1000).toFixed(2)}s`, 10, yOffset);
        yOffset += 25;
      }

      if (viewMode === 'group' && selectedGroupIndex !== null) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.font = '15px Arial';
        const groupInfo = `Group ${selectedGroupIndex + 1} / ${generationResult.groups.length}`;
        ctx.fillText(groupInfo, 10, yOffset);
        yOffset += 20;
      }

      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.font = '14px Arial';
      ctx.fillText(getModeText(), 10, yOffset);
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

    drawBackground(ctx);
    if (showGrid) {
      drawGridLines(ctx);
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
  );
}
