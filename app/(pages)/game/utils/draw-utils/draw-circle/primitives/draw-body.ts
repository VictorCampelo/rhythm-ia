import { getCachedPath } from '../cache';
import { DrawState } from '../types';

export function drawBody(
  ctx: CanvasRenderingContext2D,
  state: DrawState
): void {
  const { x, y, hitRadius, shapeType, adjustedColor, opacity } = state;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.translate(x, y);
  ctx.fillStyle = adjustedColor;
  ctx.fill(getCachedPath(shapeType, hitRadius));
  ctx.restore();
}
