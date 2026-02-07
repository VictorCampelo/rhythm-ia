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
    belongsToNextGroup,
    isNextInSequence,
  } = state;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.translate(x, y);

  const borderPath = getCachedPath(shapeType, hitRadius);

  if (shapeType === 'gem') {
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = Math.max(4, hitRadius * 0.15);
    ctx.stroke(borderPath);

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(2, hitRadius * 0.08);
    ctx.globalAlpha = opacity * 0.3;
    ctx.stroke(getCachedPath(shapeType, hitRadius - ctx.lineWidth));
  } else if (isNextInSequence && opacity > 0.4) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.lineWidth = Constants.NEXT_SEQUENCE_BORDER_WIDTH;
    ctx.stroke(borderPath);
  } else if (belongsToNextGroup) {
    ctx.strokeStyle = getCachedColor(
      adjustedColor,
      Constants.BORDER_BRIGHTNESS_ADJUSTMENT + 10,
      0
    );
    ctx.lineWidth = Constants.NORMAL_BORDER_WIDTH + 0.5;
    ctx.stroke(borderPath);
  } else {
    ctx.strokeStyle = getCachedColor(
      adjustedColor,
      Constants.BORDER_BRIGHTNESS_ADJUSTMENT,
      0
    );
    ctx.lineWidth = Constants.NORMAL_BORDER_WIDTH;
    ctx.stroke(borderPath);
  }

  ctx.restore();
}
