import { getCachedColor, getCachedPath } from '../cache';
import * as Constants from '../constants';
import { DrawState } from '../types';

export function drawBorder(
  ctx: CanvasRenderingContext2D,
  state: DrawState
): void {
  const {
    x,
    y,
    hitRadius,
    shapeType,
    adjustedColor,
    opacity,
    isNextInSequence,
    belongsToNextGroup,
    pulse,
  } = state;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.translate(x, y);

  const borderPath = getCachedPath(shapeType, hitRadius);
  const vibrantColor = getCachedColor(adjustedColor, 20, 0); // Brighter base color

  if (shapeType === 'gem') {
    // Taiko/Gem: Bright multi-layer border
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = Math.max(4, hitRadius * 0.15);
    ctx.stroke(borderPath);

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(2, hitRadius * 0.08);
    ctx.globalAlpha = opacity * 0.6;
    ctx.stroke(getCachedPath(shapeType, hitRadius - ctx.lineWidth));
  } else if (isNextInSequence) {
    // Next-in-sequence: Bright pulsing border with multiple layers
    const pulseIntensity = 1 + pulse * 0.3;

    // Outer bright ring
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4 * pulseIntensity;
    ctx.globalAlpha = opacity * 0.8;
    ctx.stroke(borderPath);

    // Inner colored ring
    ctx.strokeStyle = vibrantColor;
    ctx.lineWidth = 2.5 * pulseIntensity;
    ctx.globalAlpha = opacity * 0.9;
    ctx.stroke(borderPath);
  } else if (belongsToNextGroup) {
    // Focus group: Bright two-layer border
    ctx.strokeStyle = vibrantColor;
    ctx.lineWidth = Constants.NORMAL_BORDER_WIDTH + 1;
    ctx.stroke(borderPath);

    // Subtle inner highlight
    ctx.strokeStyle = getCachedColor(adjustedColor, 40, 0);
    ctx.lineWidth = Constants.NORMAL_BORDER_WIDTH * 0.6;
    ctx.globalAlpha = opacity * 0.7;
    ctx.stroke(borderPath);
  } else {
    // Standard: Clean single border with subtle vibrancy
    ctx.strokeStyle = vibrantColor;
    ctx.lineWidth = Constants.NORMAL_BORDER_WIDTH;
    ctx.stroke(borderPath);
  }

  ctx.restore();
}
