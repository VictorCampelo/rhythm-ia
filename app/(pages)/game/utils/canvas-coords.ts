import { MousePosition } from './types';

// Cache DPI consistently with event handlers
let cachedDpr = 1;
if (typeof window !== 'undefined') {
  cachedDpr = Math.min(window.devicePixelRatio || 1, 2);
}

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

  // Calculate scale factor between actual canvas size and CSS size
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;

  // Get coordinates relative to canvas CSS bounds
  const x = ((clientX - rect.left) * scaleX) / cachedDpr;
  const y = ((clientY - rect.top) * scaleY) / cachedDpr;

  return { x, y };
};
