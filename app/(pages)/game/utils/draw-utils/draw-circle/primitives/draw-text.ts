import * as Constants from '../constants';
import { DrawState } from '../types';

/**
 * Renders the sequence number and its background disc.
 * Optimized for high-DPI displays.
 */
export function drawText(
  ctx: CanvasRenderingContext2D,
  state: DrawState
): void {
  const {
    x,
    y,
    scale,
    opacity,
    shapeType,
    number,
    isMobile,
    responsiveScale,
    isNextInSequence,
    belongsToNextGroup,
  } = state;

  if (opacity <= 0.15) return;

  // Special UI for Taiko/Gem notes: Float the order number in a small badge
  if (shapeType === 'gem') {
    drawTaikoBadge(ctx, state);
    return;
  }

  const baseFontSize = isMobile
    ? Constants.MOBILE_BASE_FONT_SIZE
    : Constants.DESKTOP_BASE_FONT_SIZE;
  const fontSize = Math.floor(baseFontSize * scale * responsiveScale);

  ctx.save();
  ctx.font = `bold ${fontSize}px ${Constants.FONT_FAMILY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const textOpacity = Math.min(1, opacity * Constants.TEXT_OPACITY_MULTIPLIER);
  const discRadius = Math.max(0, fontSize * Constants.DISC_RADIUS_MULTIPLIER);

  // Adjust text Y position for custom shapes like heart to match visual center
  const textYOffset = shapeType === 'heart' ? fontSize * 0.15 : 0;

  if (isNextInSequence) {
    ctx.globalAlpha = textOpacity * Constants.NEXT_SEQUENCE_DISC_OPACITY;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath();
    ctx.arc(x, y, discRadius, 0, Constants.PI2);
    ctx.fill();

    ctx.globalAlpha = textOpacity * Constants.NEXT_SEQUENCE_TEXT_OPACITY;
    ctx.fillStyle = '#000000';
    ctx.fillText(number.toString(), x, y + textYOffset);
  } else {
    const discOpacity = belongsToNextGroup
      ? Constants.FOCUS_GROUP_DISC_OPACITY
      : Constants.NON_FOCUS_GROUP_DISC_OPACITY;

    ctx.globalAlpha = textOpacity * discOpacity;
    ctx.fillStyle = `rgba(255, 255, 255, ${Constants.TEXT_DISC_BACKGROUND_OPACITY})`;
    ctx.beginPath();
    ctx.arc(x, y, discRadius, 0, Constants.PI2);
    ctx.fill();

    const numberOpacity = belongsToNextGroup
      ? Constants.FOCUS_GROUP_TEXT_OPACITY
      : Constants.NON_FOCUS_GROUP_TEXT_OPACITY;
    ctx.globalAlpha = textOpacity * numberOpacity;
    ctx.fillStyle = '#000000';
    ctx.fillText(number.toString(), x, y + textYOffset);
  }

  ctx.restore();
}

/**
 * Internal helper to draw a small floating badge for Taiko sequence numbers.
 */
function drawTaikoBadge(ctx: CanvasRenderingContext2D, state: DrawState): void {
  const { x, y, hitRadius, opacity, number, isMobile, responsiveScale } = state;

  const baseFontSize = isMobile
    ? Constants.MOBILE_BASE_FONT_SIZE
    : Constants.DESKTOP_BASE_FONT_SIZE;
  const fontSize = Math.floor(
    baseFontSize * Constants.BADGE_FONT_SCALE * responsiveScale
  );

  const radius = fontSize * 0.9;
  const offset = hitRadius * Constants.BADGE_OFFSET_MULTIPLIER;
  const badgeX = x + offset;
  const badgeY = y - offset;

  ctx.save();
  ctx.globalAlpha = opacity;

  // 1. Background circle with glow
  ctx.shadowBlur = 4;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
  ctx.fillStyle = Constants.BADGE_BG_COLOR;
  ctx.strokeStyle = Constants.BADGE_BORDER_COLOR;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(badgeX, badgeY, radius, 0, Constants.PI2);
  ctx.fill();
  ctx.stroke();

  // 2. Text
  ctx.shadowBlur = 0;
  ctx.font = `bold ${fontSize}px ${Constants.FONT_FAMILY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = Constants.BADGE_TEXT_COLOR;
  ctx.fillText(number.toString(), badgeX, badgeY);

  ctx.restore();
}
