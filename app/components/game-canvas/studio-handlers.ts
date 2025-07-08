import { useRef, useState, useCallback } from "react";
import { GameState } from "../../lib/game-processing/game-state";
import { ClickablePoint } from "../../lib/shared/types";

interface StudioInteractionOptions {
  isStudioMode: boolean;
  isPlaying: boolean;
  gameState: GameState | null;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  onPointUpdate?: (pointId: string, x: number, y: number) => void;
  isMobile: boolean;
}

export function useStudioInteractions({
  isStudioMode,
  isPlaying,
  gameState,
  canvasRef,
  onPointUpdate,
  isMobile,
}: StudioInteractionOptions) {
  const [draggingPoint, setDraggingPoint] = useState<ClickablePoint | null>(
    null
  );
  const dragOffsetPx = useRef({ x: 0, y: 0 });

  const getMousePosPx = (e: MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!isStudioMode || isPlaying || !gameState || !canvasRef.current) return;
      const posPx = getMousePosPx(e.nativeEvent);
      const canvas = canvasRef.current;
      const baseRadiusPx = (isMobile ? 60 : 70);
      const hitRadiusPx = baseRadiusPx * 1.2;

      const points = gameState.getPoints();
      for (const point of points) {
        if (!point.wasClicked) {
          const pointPx = { x: point.x * canvas.width, y: point.y * canvas.height };
          const dx = posPx.x - pointPx.x;
          const dy = posPx.y - pointPx.y;
          if (dx * dx + dy * dy < hitRadiusPx * hitRadiusPx) {
            setDraggingPoint(point);
            dragOffsetPx.current = { x: dx, y: dy };
            break;
          }
        }
      }
    },
    [isStudioMode, isPlaying, gameState, isMobile]
  );

  const handleMouseUp = useCallback(() => {
    if (draggingPoint && onPointUpdate && canvasRef.current) {
      onPointUpdate(draggingPoint.id, draggingPoint.x, draggingPoint.y);
    }
    setDraggingPoint(null);
  }, [draggingPoint, onPointUpdate]);

  const handleCanvasMouseMove = useCallback(
    (e: MouseEvent) => {
      if (draggingPoint && canvasRef.current) {
        const posPx = getMousePosPx(e);
        const canvas = canvasRef.current;
        draggingPoint.x = (posPx.x - dragOffsetPx.current.x) / canvas.width;
        draggingPoint.y = (posPx.y - dragOffsetPx.current.y) / canvas.height;
      }
    },
    [draggingPoint]
  );

  return {
    draggingPoint,
    handleMouseDown,
    handleMouseUp,
    handleCanvasMouseMove,
  };
}
