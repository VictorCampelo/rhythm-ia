import * as Constants from '../constants';
import { DrawState } from '../types';

/**
 * Renders the visual feedback when a note is successfully hit.
 */
export function drawHitFX(
  ctx: CanvasRenderingContext2D,
  state: DrawState
): void {
  const {
    x,
    y,
    hitRadius,
    hitAnimationProgress,
    performanceMode,
    isInactiveGroup,
    wasClicked,
  } = state;

  if (
    wasClicked &&
    hitAnimationProgress >= 0 &&
    hitAnimationProgress < 1.0 &&
    !performanceMode &&
    !isInactiveGroup
  ) {
    const easedFlash = 1 - Math.pow(hitAnimationProgress, 2);

    ctx.save();

    // Expanding white ring
    ctx.globalAlpha = easedFlash * 0.5;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.5 * easedFlash + 1;
    ctx.beginPath();
    ctx.arc(
      x,
      y,
      hitRadius * (1 + hitAnimationProgress * 0.4),
      0,
      Constants.PI2
    );
    ctx.stroke();

    // Brief flash in center
    if (hitAnimationProgress < 0.3) {
      const flashIntensity = 1 - hitAnimationProgress / 0.3;
      ctx.globalAlpha = flashIntensity * 0.4;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(x, y, hitRadius * 0.6, 0, Constants.PI2);
      ctx.fill();
    }

    ctx.restore();
  }
}
