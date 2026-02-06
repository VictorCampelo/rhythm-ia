import * as Constants from '../constants';
import { DrawState } from '../types';

/**
 * Renders the contracting approach circle logic.
 */
export function drawApproach(
  ctx: CanvasRenderingContext2D,
  state: DrawState,
  params: { appearTime: number }
): void {
  const {
    x,
    y,
    opacity,
    approachRadius,
    adjustedColor,
    isNextInSequence,
    isMobile,
    performanceMode,
    approachScale,
    wasClicked,
  } = state;

  // Drawing condition for approach circle
  if (
    !wasClicked &&
    approachScale > Constants.APPROACH_CIRCLE_SCALE_THRESHOLD
  ) {
    const approachOpacity = Math.max(
      0.4,
      opacity *
        (isNextInSequence
          ? Constants.APPROACH_CIRCLE_NEXT_OPACITY
          : Constants.APPROACH_CIRCLE_NORMAL_OPACITY)
    );

    const approachLineWidth = isNextInSequence
      ? isMobile
        ? Constants.MOBILE_APPROACH_LINE_WIDTH
        : Constants.DESKTOP_APPROACH_LINE_WIDTH
      : isMobile
        ? Constants.MOBILE_NORMAL_LINE_WIDTH
        : Constants.DESKTOP_NORMAL_LINE_WIDTH;

    ctx.save();
    ctx.globalAlpha = Math.min(1, approachOpacity);

    ctx.beginPath();
    ctx.arc(x, y, approachRadius, 0, Constants.PI2);
    ctx.strokeStyle = isNextInSequence ? '#ffd700' : adjustedColor;
    ctx.lineWidth = approachLineWidth;

    if (!performanceMode && isNextInSequence) {
      ctx.shadowColor = '#ffd700';
      ctx.shadowBlur = Constants.APPROACH_SHADOW_BLUR;
    }
    ctx.stroke();
    ctx.restore();
  }
}
