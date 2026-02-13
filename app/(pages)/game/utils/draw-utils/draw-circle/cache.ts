import { ShapeType } from '../../../../../lib/types/game-shape';
import { adjustColor } from '../../color-utils';
import { generateShapePath } from '../../shape-path-generator';
import * as Constants from './constants';

// Caches for performance optimization
const colorCache = new Map<string, string>();
const gradientCache = new Map<string, CanvasGradient>();
const pathCache = new Map<string, Path2D>();

let lastCacheCleanup = Date.now();

/**
 * Gets or creates a cached adjusted color.
 */
export function getCachedColor(
  color: string,
  brightness: number,
  desaturation: number
): string {
  const key = `${color}_${brightness}_${desaturation}`;
  if (!colorCache.has(key)) {
    colorCache.set(key, adjustColor(color, { brightness, desaturation }));
  }
  return colorCache.get(key)!;
}

/**
 * Gets or creates a cached gradient defined at origin (0,0).
 */
export function getCachedGradient(
  ctx: CanvasRenderingContext2D,
  radius: number,
  color: string,
  type: 'main' | 'inner'
): CanvasGradient {
  const safeRadius = Math.max(
    Constants.MIN_GRADIENT_RADIUS || 1,
    Math.round(Number(radius) || 1)
  );
  const cacheKey = `${color}_${type}_${safeRadius}`;

  if (!gradientCache.has(cacheKey)) {
    let gradient: CanvasGradient;
    const cx = 0;
    const cy = 0;

    if (type === 'main') {
      gradient = ctx.createRadialGradient(
        cx - safeRadius * Constants.GRADIENT_OFFSET_MULTIPLIER,
        cy - safeRadius * Constants.GRADIENT_OFFSET_MULTIPLIER,
        0,
        cx,
        cy,
        safeRadius * Constants.GRADIENT_RADIUS_MULTIPLIER
      );
      gradient.addColorStop(
        Constants.GRADIENT_STOP_POSITIONS[0],
        getCachedColor(color, Constants.GRADIENT_BRIGHTNESS_VALUES[0], 0)
      );
      gradient.addColorStop(
        Constants.GRADIENT_STOP_POSITIONS[1],
        getCachedColor(color, Constants.GRADIENT_BRIGHTNESS_VALUES[1], 0)
      );
      gradient.addColorStop(Constants.GRADIENT_STOP_POSITIONS[2], color);
      gradient.addColorStop(
        Constants.GRADIENT_STOP_POSITIONS[3],
        getCachedColor(color, Constants.GRADIENT_BRIGHTNESS_VALUES[2], 0)
      );
    } else {
      gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, safeRadius);
      gradient.addColorStop(
        Constants.INNER_GRADIENT_STOP_POSITIONS[0],
        getCachedColor(color, Constants.INNER_GRADIENT_BRIGHTNESS_VALUES[0], 0)
      );
      gradient.addColorStop(
        Constants.INNER_GRADIENT_STOP_POSITIONS[1],
        getCachedColor(color, Constants.INNER_GRADIENT_BRIGHTNESS_VALUES[1], 0)
      );
      gradient.addColorStop(
        Constants.INNER_GRADIENT_STOP_POSITIONS[2],
        getCachedColor(color, Constants.INNER_GRADIENT_BRIGHTNESS_VALUES[2], 0)
      );
    }

    gradientCache.set(cacheKey, gradient);
  }
  return gradientCache.get(cacheKey)!;
}

/**
 * Gets or creates a cached path centered at origin (0,0).
 */
export function getCachedPath(shapeType: ShapeType, radius: number): Path2D {
  const safeRadius = Math.max(
    Constants.MIN_GRADIENT_RADIUS || 1,
    Math.round(Number(radius) || 1)
  );
  const key = `${shapeType}_${safeRadius}`;
  if (!pathCache.has(key)) {
    const path = generateShapePath(shapeType, safeRadius);
    pathCache.set(key, path);
  }
  return pathCache.get(key)!;
}

/**
 * Periodically clears caches to prevent memory growth.
 */
export function cleanupCaches() {
  const now = Date.now();
  if (now - lastCacheCleanup > Constants.CACHE_CLEANUP_INTERVAL) {
    if (colorCache.size > 200) colorCache.clear();
    if (gradientCache.size > 150) gradientCache.clear();
    if (pathCache.size > 50) pathCache.clear();
    lastCacheCleanup = now;
  }
}
