import { MousePosition } from './types';

/**
 * Converts client coordinates (screen position) to canvas coordinates.
 * With DPI scaling, we return coordinates in CSS pixels (display dimensions)
 * since the canvas context is already scaled via ctx.scale(dpr, dpr).
 * 
 * This ensures that click detection works correctly with high-DPI displays.
 */
export const getCanvasCoordinates = (
  clientX: number,
  clientY: number,
  canvas: HTMLCanvasElement
): MousePosition | null => {
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return null;
  
  // With DPI scaling, the canvas context is pre-scaled.
  // We return coordinates in CSS pixels (display dimensions), not canvas pixels.
  // This matches how drawing functions now use displayWidth/displayHeight.
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  
  return { x, y };
};
