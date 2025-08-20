'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import {
  ClickablePoint,
  GenerationResult,
} from '@/lib/types/game-canvas-types';
import { getCanvasCoordinates } from '@/components/game-canvas/utils/canvas-coords';
import { drawCircle } from '@/components/game-canvas/draw-utils/draw-circle';
import { drawGroupConnections } from '@/components/game-canvas/draw-utils/draw-connections';
import { updateVisualEffects } from '@/components/game-canvas/draw-utils/draw-visual-effects';
import { VisualEffects } from '@/components/game-canvas/utils/types';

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
  });
  const nextEffectId = useRef(0);

  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    draggedPoint: null,
    startX: 0,
    startY: 0,
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const container = canvas?.parentElement;
    if (canvas && container) {
      const renderScale = 0.78;
      canvas.width = container.clientWidth * renderScale;
      canvas.height = container.clientHeight * renderScale;
    }
  }, []);

  useEffect(() => {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [resizeCanvas]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onTimeUpdate = () => setCurrentTime(audio.currentTime * 1000);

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

  const findPointAtPosition = useCallback(
    (x: number, y: number): ClickablePoint | null => {
      const canvas = canvasRef.current;
      if (!canvas) return null;

      const normX = x / canvas.width;
      const normY = y / canvas.height;
      const hitRadius = 0.05;

      let closestPoint: ClickablePoint | null = null;
      let closestDistance = Infinity;

      for (const point of generationResult.points) {
        const distance = Math.sqrt(
          (normX - point.x) ** 2 + (normY - point.y) ** 2
        );
        if (distance < hitRadius && distance < closestDistance) {
          closestDistance = distance;
          closestPoint = point;
        }
      }

      return closestPoint;
    },
    [generationResult.points]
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
        const normX = coords.x / canvas.width;
        const normY = coords.y / canvas.height;
        const currentTime = audioRef.current.currentTime;
        onPointAdd(normX, normY, currentTime);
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

      setDragState(prev => ({ ...prev, isDragging: true }));

      const normX = Math.max(0.05, Math.min(0.95, coords.x / canvas.width));
      const normY = Math.max(0.05, Math.min(0.95, coords.y / canvas.height));

      onPointPositionChange(dragState.draggedPoint.id, normX, normY);
    },
    [dragState.draggedPoint, onPointPositionChange, editMode]
  );

  const handleMouseUp = useCallback(() => {
    setDragState({
      isDragging: false,
      draggedPoint: null,
      startX: 0,
      startY: 0,
    });
  }, []);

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

      setDragState(prev => ({ ...prev, isDragging: true }));

      const normX = Math.max(0.05, Math.min(0.95, coords.x / canvas.width));
      const normY = Math.max(0.05, Math.min(0.95, coords.y / canvas.height));

      onPointPositionChange(dragState.draggedPoint.id, normX, normY);
    },
    [dragState.draggedPoint, onPointPositionChange]
  );

  const handleTouchEnd = useCallback(() => {
    setDragState({
      isDragging: false,
      draggedPoint: null,
      startX: 0,
      startY: 0,
    });
  }, []);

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

  const getActivePoints = useCallback((): ClickablePoint[] => {
    let pointsToShow = generationResult.points;

    // Filter by group if in group view mode
    if (
      viewMode === 'group' &&
      selectedGroupIndex !== null &&
      generationResult.groups[selectedGroupIndex]
    ) {
      pointsToShow = generationResult.groups[selectedGroupIndex];
    }

    if (!isPlaying) {
      return pointsToShow;
    }

    const APPEAR_WINDOW = 1200;
    const OK_WINDOW = 900;
    const missFadeDuration = 1000;

    return pointsToShow.filter(point => {
      const timeDiff = point.time - currentTime;
      return (
        timeDiff <= APPEAR_WINDOW && timeDiff >= -(OK_WINDOW + missFadeDuration)
      );
    });
  }, [
    generationResult.points,
    generationResult.groups,
    currentTime,
    isPlaying,
    viewMode,
    selectedGroupIndex,
  ]);

  const drawStudioConnections = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const pointsToDraw = getActivePoints();
      if (!pointsToDraw) return;

      const APPEAR_WINDOW = 1200;
      const OK_WINDOW = 900;

      if (pointsToDraw.length > 1) {
        drawGroupConnections(
          ctx,
          pointsToDraw,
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
    ]
  );

  const getNextPoint = useCallback((): ClickablePoint | null => {
    return generationResult.points.find(point => !point.wasClicked) || null;
  }, [generationResult.points]);

  const drawPoints = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const pointsToDraw = getActivePoints();
      if (!pointsToDraw) return;

      const nextPoint = getNextPoint();
      const nextGroupId = nextPoint?.groupId;
      // const nextGroupNumber = nextPoint?.groupNumber;

      const APPEAR_WINDOW = 1200;
      const OK_WINDOW = 900;

      for (const point of pointsToDraw) {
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
    [currentTime, isMobile, isPlaying, getActivePoints, getNextPoint]
  );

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
      const modeText =
        editMode === 'add'
          ? 'ADD MODE - Click to add point'
          : editMode === 'remove'
            ? 'REMOVE MODE - Click point to delete'
            : 'VIEW MODE - Drag to move points';
      ctx.fillText(modeText, 10, yOffset);
      ctx.restore();
    },
    [
      currentTime,
      isPlaying,
      viewMode,
      selectedGroupIndex,
      editMode,
      generationResult.groups.length,
    ]
  );

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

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
