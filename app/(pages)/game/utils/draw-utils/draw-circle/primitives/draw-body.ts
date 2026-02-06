import { getCachedGradient, getCachedPath } from '../cache';
import { DrawState } from '../types';

/**
 * Renders the main colored body of the note shape.
 */
export function drawBody(
  ctx: CanvasRenderingContext2D,
  state: DrawState
): void {
  const {
    x,
    y,
    hitRadius,
    shapeType,
    adjustedColor,
    performanceMode,
    opacity,
  } = state;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.translate(x, y);

  if (shapeType === 'gem') {
    // Special body for Gem/Taiko
    ctx.fillStyle = adjustedColor;
    ctx.fill(getCachedPath(shapeType, hitRadius));
  } else {
    // Standard gradient body
    if (!performanceMode) {
      ctx.fillStyle = getCachedGradient(ctx, hitRadius, adjustedColor, 'main');
    } else {
      ctx.fillStyle = adjustedColor;
    }
    ctx.fill(getCachedPath(shapeType, hitRadius));
  }

  ctx.restore();
}
