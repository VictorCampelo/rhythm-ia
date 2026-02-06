import * as Constants from './constants';

// Cache DPI for performance
let cachedDpr = 1;
if (typeof globalThis.window !== 'undefined') {
  cachedDpr = Math.min(globalThis.window.devicePixelRatio || 1, 3);
}

export function getCachedDpr(): number {
  return cachedDpr;
}

/**
 * Calculates a responsive multiplier for note sizes based on canvas dimensions.
 * Ensures notes are usable across mobile and desktop viewports.
 */
export function getResponsiveScale(
  canvasWidth: number,
  isMobile: boolean
): number {
  const dpr = getCachedDpr();
  const displayWidth = canvasWidth / dpr;

  return Math.min(
    Math.max(
      displayWidth /
        (isMobile
          ? Constants.MOBILE_CANVAS_DIVISOR
          : Constants.DESKTOP_CANVAS_DIVISOR),
      Constants.MIN_RESPONSIVE_SCALE
    ),
    Constants.MAX_RESPONSIVE_SCALE
  );
}
