import { getCachedColor, getCachedPath } from '../cache';
import * as Constants from '../constants';
import { DrawState } from '../types';

/**
 * Renders the multi-layered border logic for notes.
 */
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
    performanceMode,
    belongsToNextGroup,
    isNextInSequence,
  } = state;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.translate(x, y);

  const borderPath = getCachedPath(shapeType, hitRadius);

  if (shapeType === 'gem') {
    // Thick robust border for Taiko/Gem
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = Math.max(4, hitRadius * 0.15);
    ctx.stroke(borderPath);

    // Inner highlight border
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(2, hitRadius * 0.08);
    ctx.globalAlpha = opacity * 0.3;
    ctx.stroke(getCachedPath(shapeType, hitRadius - ctx.lineWidth));
  } else if (!performanceMode && isNextInSequence && opacity > 0.4) {
    // Critical next-note glow border
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.lineWidth = Constants.NEXT_SEQUENCE_BORDER_WIDTH;
    ctx.shadowColor = '#FFFFFF';
    ctx.shadowBlur = 8;
    ctx.stroke(borderPath);
    ctx.shadowBlur = 0;
  } else if (belongsToNextGroup) {
    // Focus group border
    ctx.strokeStyle = getCachedColor(
      adjustedColor,
      Constants.BORDER_BRIGHTNESS_ADJUSTMENT + 10,
      0
    );
    ctx.lineWidth = Constants.NORMAL_BORDER_WIDTH + 0.5;
    if (!performanceMode) {
      ctx.shadowColor = adjustedColor;
      ctx.shadowBlur = Constants.BORDER_SHADOW_BLUR;
    }
    ctx.stroke(borderPath);
  } else {
    // Standard border
    ctx.strokeStyle = getCachedColor(
      adjustedColor,
      Constants.BORDER_BRIGHTNESS_ADJUSTMENT,
      0
    );
    ctx.lineWidth = Constants.NORMAL_BORDER_WIDTH;
    if (!performanceMode) {
      ctx.shadowColor = adjustedColor;
      ctx.shadowBlur = Constants.BORDER_SHADOW_BLUR * 0.6;
    }
    ctx.stroke(borderPath);
  }

  ctx.restore();
}
