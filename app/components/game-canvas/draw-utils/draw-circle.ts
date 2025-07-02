import { MutableRefObject } from "react";
import type { ClickablePoint } from "../../../lib/shared/types";
import { adjustColor } from "../color-utils";
import { VisualEffects } from "../types";

// Visual Constants
const DESATURATION_NON_FOCUS = 0.7;
const BRIGHTNESS_REDUCTION_NON_FOCUS = -20;
const FADE_OUT_MISS_DURATION = 800;
const FADE_OUT_HIT_DURATION = 350;
const MIN_RESPONSIVE_SCALE = 0.7;
const MAX_RESPONSIVE_SCALE = 1.5;
const MOBILE_CANVAS_DIVISOR = 400;
const DESKTOP_CANVAS_DIVISOR = 800;

// Animation Constants
const MOBILE_MIN_OPACITY = 0.3;
const MOBILE_SCALE_BASE = 0.6;
const MOBILE_SCALE_MULTIPLIER = 0.4;
const DESKTOP_MIN_OPACITY = 0.2;
const DESKTOP_OPACITY_MULTIPLIER = 0.8;
const DESKTOP_SCALE_BASE = 0.3;
const DESKTOP_SCALE_MULTIPLIER = 0.7;
const APPROACH_SCALE_BASE = 2.5;
const APPROACH_SCALE_REDUCTION = 1.5;

// Hit/Miss Animation Constants
const HIT_SCALE_EXPANSION = 0.7;
const MISS_OPACITY_REDUCTION = 0.5;
const MISS_SCALE_FACTOR = 1.1;
const FADE_PROGRESS_SCALE_FACTOR = 0.1;

// Group Focus Constants
const GROUP_FOCUS_MULTIPLIER_ACTIVE = 1.0;
const GROUP_FOCUS_MULTIPLIER_INACTIVE = 0.4;

// Pulse Constants
const PULSE_FREQUENCY = 0.015;
const PULSE_SCALE_MULTIPLIER = 0.25;
const SLOW_PULSE_FREQUENCY = 0.005;
const SLOW_PULSE_SCALE_BASE = 1.8;
const SLOW_PULSE_SCALE_MULTIPLIER = 0.4;
const UPCOMING_GROUP_PULSE_FREQUENCY = 0.012;

// Radius Constants
const MIN_BASE_RADIUS = 28;
const MAX_BASE_RADIUS = 55;
const MOBILE_BASE_RADIUS = 42;
const DESKTOP_BASE_RADIUS = 45;

// Marker Constants
const MARKER_Y_OFFSET_BASE = 25;
const MARKER_Y_OFFSET_PULSE = 10;
const MOBILE_MARKER_SIZE = 14;
const DESKTOP_MARKER_SIZE = 18;
const MARKER_BASE_OPACITY = 0.6;
const MARKER_PULSE_OPACITY = 0.4;

// Aura Constants
const AURA_RADIUS_MULTIPLIER = 1.8;
const AURA_BASE_OPACITY = 0.4;
const AURA_PULSE_OPACITY = 0.3;
const INNER_AURA_RADIUS_MULTIPLIER = 1.7;
const OUTER_AURA_RADIUS_MULTIPLIER = 3;
const AURA_OPACITY_THRESHOLD = 0.6;
const CLICKABLE_AURA_RADIUS_MULTIPLIER = 1.6;
const CLICKABLE_AURA_OPACITY = 0.3;
const CLICKABLE_AURA_LINE_WIDTH = 2;

// Approach Circle Constants
const APPROACH_CIRCLE_TIME_THRESHOLD = 0.6;
const APPROACH_CIRCLE_SCALE_THRESHOLD = 1.1;
const APPROACH_CIRCLE_NEXT_OPACITY = 0.9;
const APPROACH_CIRCLE_NORMAL_OPACITY = 0.6;
const MOBILE_APPROACH_LINE_WIDTH = 4;
const DESKTOP_APPROACH_LINE_WIDTH = 5;
const MOBILE_NORMAL_LINE_WIDTH = 2;
const DESKTOP_NORMAL_LINE_WIDTH = 3;
const APPROACH_SHADOW_BLUR = 15;

// Gradient Constants
const GRADIENT_OFFSET_MULTIPLIER = 0.4;
const GRADIENT_RADIUS_MULTIPLIER = 1.2;
const GRADIENT_BRIGHTNESS_VALUES = [150, 80, -80];
const GRADIENT_STOP_POSITIONS = [0, 0.3, 0.7, 1];

// Highlight Constants
const HIGHLIGHT_OFFSET_MULTIPLIER = 0.3;
const HIGHLIGHT_RADIUS_MULTIPLIER = 0.6;
const HIGHLIGHT_OPACITY = 0.7;
const HIGHLIGHT_POSITION_OFFSET = 0.2;
const HIGHLIGHT_SIZE_MULTIPLIER = 0.4;

// Border Constants
const NEXT_SEQUENCE_BORDER_WIDTH = 8;
const NEXT_SEQUENCE_OUTER_BORDER_WIDTH = 3;
const NEXT_SEQUENCE_OUTER_RADIUS_MULTIPLIER = 1.15;
const NORMAL_BORDER_WIDTH = 3;
const BORDER_BRIGHTNESS_ADJUSTMENT = 120;
const BORDER_SHADOW_BLUR = 8;
const BORDER_OPACITY_BASE = 0.7;
const BORDER_PULSE_MULTIPLIER = 0.3;
const BORDER_SHADOW_BLUR_NEXT = 40;

// Inner Circle Constants
const INNER_RADIUS_MULTIPLIER = 0.6;
const INNER_CIRCLE_OPACITY = 0.9;
const INNER_GRADIENT_BRIGHTNESS_VALUES = [220, 120, 50];
const INNER_GRADIENT_STOP_POSITIONS = [0, 0.5, 1];
const INNER_FALLBACK_BRIGHTNESS = 60;

// Sparkle Constants
const PI2 = Math.PI * 2;
const gradientCache = new Map<string, CanvasGradient>();
const colorCache = new Map<string, string>();

function getCachedColor(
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

// Font Constants
const MOBILE_BASE_FONT_SIZE = 22;
const DESKTOP_BASE_FONT_SIZE = 28;
const FONT_FAMILY = "Arial, sans-serif";
const TEXT_OPACITY_MULTIPLIER = 1.5;
const DISC_RADIUS_MULTIPLIER = 0.7;

// Next Sequence Text Constants
const NEXT_SEQUENCE_DISC_OPACITY = 0.8;
const NEXT_SEQUENCE_TEXT_OPACITY = 1.0;

// Normal Text Constants
const FOCUS_GROUP_DISC_OPACITY = 0.5;
const NON_FOCUS_GROUP_DISC_OPACITY = 0.25;
const FOCUS_GROUP_TEXT_OPACITY = 0.7;
const NON_FOCUS_GROUP_TEXT_OPACITY = 0.4;
const TEXT_DISC_BACKGROUND_OPACITY = 0.7;

function buildShapePath(
  ctx: CanvasRenderingContext2D,
  shape: number,
  x: number,
  y: number,
  radius: number
) {
  ctx.beginPath();
  // switch (shape) {
  //   default:
  //   case 0:
  ctx.arc(x, y, radius, 0, PI2);
  //   break;
  // case 1:
  //   drawDiamond(ctx, x, y, radius);
  //   break;
  // case 2:
  //   drawHexagon(ctx, x, y, radius);
  //   break;
  // }
}

function drawDiamond(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number
) {
  ctx.moveTo(x, y - radius);
  ctx.lineTo(x + radius, y);
  ctx.lineTo(x, y + radius);
  ctx.lineTo(x - radius, y);
  ctx.closePath();
}

function drawHexagon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number
) {
  const angleStep = Math.PI / 3;

  ctx.moveTo(x + radius, y);

  for (let i = 1; i < 6; i++) {
    const angle = i * angleStep;
    const pointX = x + Math.cos(angle) * radius;
    const pointY = y + Math.sin(angle) * radius;
    ctx.lineTo(pointX, pointY);
  }

  ctx.closePath();
}

/**
 * Draws a single clickable point (a circle) on the canvas.
 * This function handles all visual aspects of the point, including its
 * appearance animation, hit/miss feedback, auras, and number display.
 * @param ctx - The canvas 2D rendering context.
 * @param point - The clickable point object to draw.
 * @param currentTime - The current time in the song, in milliseconds.
 * @param nextPoint - The next point in the sequence, used for certain visual cues.
 * @param appearTime - The time window for a point to appear before its hit time.
 * @param hitWindow - The time window around a point's hit time where it can be clicked.
 * @param nextGroupId - The ID of the group that is next in the sequence.
 * @param nextGroupNumber - The number of the group that is next in the sequence.
 * @param isMobile - A boolean indicating if the game is running on a mobile device.
 * @param performanceMode - A boolean indicating if performance mode is enabled.
 * @param nextEffectId - A mutable ref to track the ID for the next visual effect.
 * @param visualEffectsRef - A mutable ref to the object holding all visual effects.
 */
export const drawCircle = (
  ctx: CanvasRenderingContext2D,
  point: ClickablePoint,
  currentTime: number,
  nextPoint: ClickablePoint | null,
  appearTime: number,
  hitWindow: number,
  nextGroupId: string | undefined,
  nextGroupNumber: number | undefined,
  isMobile: boolean,
  performanceMode: boolean,
  nextEffectId: MutableRefObject<number>,
  visualEffectsRef: MutableRefObject<VisualEffects>
) => {
  const {
    time,
    number,
    groupNumber,
    wasClicked,
    color,
    isClickable,
    isNextInSequence,
    groupId,
    clickTime,
  } = point;

  const belongsToNextGroup = groupId === nextGroupId;
  const shape = groupNumber % 3;
  const canvas = ctx.canvas;
  const x = point.x * canvas.width;
  const y = point.y * canvas.height;

  if (!isFinite(x) || !isFinite(y)) return;

  let adjustedColor = color;
  if (!belongsToNextGroup) {
    adjustedColor = getCachedColor(
      color,
      BRIGHTNESS_REDUCTION_NON_FOCUS,
      DESATURATION_NON_FOCUS
    );
  }

  const timeDiff = time - currentTime;
  const responsiveScale = Math.min(
    Math.max(
      canvas.width /
        (isMobile ? MOBILE_CANVAS_DIVISOR : DESKTOP_CANVAS_DIVISOR),
      MIN_RESPONSIVE_SCALE
    ),
    MAX_RESPONSIVE_SCALE
  );

  if (
    timeDiff > appearTime ||
    timeDiff < -(hitWindow + FADE_OUT_MISS_DURATION)
  ) {
    if (
      !(
        wasClicked &&
        clickTime &&
        currentTime >= time &&
        currentTime < time + FADE_OUT_HIT_DURATION
      )
    ) {
      return;
    }
  }

  let opacity = 1;
  let scale = 1;
  let approachScale = 1;
  let pulse = 0;

  if (timeDiff > 0) {
    const progress = 1 - timeDiff / appearTime;
    if (isMobile) {
      opacity = Math.max(MOBILE_MIN_OPACITY, progress);
      scale = MOBILE_SCALE_BASE + progress * MOBILE_SCALE_MULTIPLIER;
    } else {
      opacity = DESKTOP_MIN_OPACITY + progress * DESKTOP_OPACITY_MULTIPLIER;
      scale = DESKTOP_SCALE_BASE + progress * DESKTOP_SCALE_MULTIPLIER;
    }
    approachScale = APPROACH_SCALE_BASE - progress * APPROACH_SCALE_REDUCTION;
  }

  let hitAnimationProgress = -1;
  if (wasClicked) {
    if (clickTime) {
      if (currentTime >= time) {
        const timeSinceBeat = currentTime - time;
        if (timeSinceBeat < FADE_OUT_HIT_DURATION) {
          hitAnimationProgress = timeSinceBeat / FADE_OUT_HIT_DURATION;
          const easedProgress = 1 - Math.pow(1 - hitAnimationProgress, 4);
          opacity = 1 - hitAnimationProgress * hitAnimationProgress;
          scale = 1 + easedProgress * HIT_SCALE_EXPANSION;
          approachScale = 1;
        } else {
          opacity = 0;
        }
      }
    } else {
      const timeAfterHitWindow = Math.abs(timeDiff) - hitWindow;
      if (timeAfterHitWindow > 0) {
        const fadeProgress = timeAfterHitWindow / FADE_OUT_MISS_DURATION;
        opacity = MISS_OPACITY_REDUCTION * (1 - fadeProgress);
        scale = MISS_SCALE_FACTOR;
        approachScale = 1;
      } else {
        const fadeProgress = Math.abs(timeDiff) / hitWindow;
        opacity = 1 - fadeProgress * MISS_OPACITY_REDUCTION;
        scale = 1 + fadeProgress * FADE_PROGRESS_SCALE_FACTOR;
      }
    }
  } else if (timeDiff <= 0) {
    const fadeProgress = Math.abs(timeDiff) / hitWindow;
    opacity = Math.max(0, 1 - fadeProgress * MISS_OPACITY_REDUCTION);
    scale = 1 + fadeProgress * FADE_PROGRESS_SCALE_FACTOR;
  }

  if (opacity <= 0.01) return;

  const baseOpacity = opacity;
  const groupFocusMultiplier =
    belongsToNextGroup || isNextInSequence
      ? GROUP_FOCUS_MULTIPLIER_ACTIVE
      : GROUP_FOCUS_MULTIPLIER_INACTIVE;
  opacity *= groupFocusMultiplier;

  if (isNextInSequence && !performanceMode) {
    pulse = (Math.sin(currentTime * PULSE_FREQUENCY) + 1) * 0.5;
    scale *= 1 + pulse * PULSE_SCALE_MULTIPLIER;
  }

  const baseRadius = Math.max(
    MIN_BASE_RADIUS,
    Math.min(
      MAX_BASE_RADIUS,
      (isMobile ? MOBILE_BASE_RADIUS : DESKTOP_BASE_RADIUS) * responsiveScale
    )
  );
  const hitRadius = baseRadius * scale;
  const approachRadius = hitRadius * approachScale;

  ctx.save();

  if (
    timeDiff > 0 &&
    timeDiff < appearTime * APPROACH_CIRCLE_TIME_THRESHOLD &&
    approachScale > APPROACH_CIRCLE_SCALE_THRESHOLD
  ) {
    ctx.globalAlpha =
      opacity *
      (isNextInSequence
        ? APPROACH_CIRCLE_NEXT_OPACITY
        : APPROACH_CIRCLE_NORMAL_OPACITY);
    ctx.beginPath();
    ctx.arc(x, y, approachRadius, 0, PI2);
    ctx.strokeStyle = isNextInSequence ? "#ffd700" : adjustedColor;
    ctx.lineWidth = isNextInSequence
      ? isMobile
        ? MOBILE_APPROACH_LINE_WIDTH
        : DESKTOP_APPROACH_LINE_WIDTH
      : isMobile
      ? MOBILE_NORMAL_LINE_WIDTH
      : DESKTOP_NORMAL_LINE_WIDTH;
    if (!performanceMode && isNextInSequence) {
      ctx.shadowColor = "#ffd700";
      ctx.shadowBlur = APPROACH_SHADOW_BLUR;
    }
    ctx.stroke();
    if (!performanceMode) {
      ctx.shadowBlur = 0;
    }
  }

  if (!performanceMode) {
    const gradientKey = `main_${adjustedColor}_${hitRadius}`;
    let mainGradient = gradientCache.get(gradientKey);
    if (!mainGradient) {
      mainGradient = ctx.createRadialGradient(
        x - hitRadius * GRADIENT_OFFSET_MULTIPLIER,
        y - hitRadius * GRADIENT_OFFSET_MULTIPLIER,
        0,
        x,
        y,
        hitRadius * GRADIENT_RADIUS_MULTIPLIER
      );
      mainGradient.addColorStop(
        GRADIENT_STOP_POSITIONS[0],
        getCachedColor(adjustedColor, GRADIENT_BRIGHTNESS_VALUES[0], 0)
      );
      mainGradient.addColorStop(
        GRADIENT_STOP_POSITIONS[1],
        getCachedColor(adjustedColor, GRADIENT_BRIGHTNESS_VALUES[1], 0)
      );
      mainGradient.addColorStop(GRADIENT_STOP_POSITIONS[2], adjustedColor);
      mainGradient.addColorStop(
        GRADIENT_STOP_POSITIONS[3],
        getCachedColor(adjustedColor, GRADIENT_BRIGHTNESS_VALUES[2], 0)
      );
      gradientCache.set(gradientKey, mainGradient);
    }
    ctx.fillStyle = mainGradient;
  } else {
    ctx.fillStyle = adjustedColor;
  }

  ctx.globalAlpha = opacity;
  buildShapePath(ctx, shape, x, y, hitRadius);
  ctx.fill();

  if (
    hitAnimationProgress >= 0 &&
    hitAnimationProgress < 0.6 &&
    !performanceMode
  ) {
    const flashProgress = hitAnimationProgress / 0.6;
    ctx.save();
    ctx.globalAlpha = opacity * (1 - flashProgress);
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 2 + 8 * (1 - flashProgress);
    ctx.shadowColor = "#FFFFFF";
    ctx.shadowBlur = 25;
    ctx.globalCompositeOperation = "lighter";
    buildShapePath(ctx, shape, x, y, hitRadius);
    ctx.stroke();
    ctx.restore();
  }

  ctx.globalAlpha = opacity;
  buildShapePath(ctx, shape, x, y, hitRadius);

  if (!performanceMode && isNextInSequence && opacity > 0.6) {
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = NEXT_SEQUENCE_BORDER_WIDTH;
    ctx.shadowColor = "#FFFFFF";
    ctx.shadowBlur = 40;
    ctx.stroke();

    ctx.globalAlpha =
      opacity * (BORDER_OPACITY_BASE + pulse * BORDER_PULSE_MULTIPLIER);
    buildShapePath(ctx, shape, x, y, hitRadius * 1.15);
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 3;
    ctx.stroke();
  } else {
    ctx.strokeStyle = getCachedColor(
      adjustedColor,
      BORDER_BRIGHTNESS_ADJUSTMENT,
      0
    );
    ctx.lineWidth = NORMAL_BORDER_WIDTH;
    if (!performanceMode) {
      ctx.shadowColor = adjustedColor;
      ctx.shadowBlur = BORDER_SHADOW_BLUR;
    }
    ctx.stroke();
  }

  if (!performanceMode) {
    ctx.shadowBlur = 0;
  }

  const innerRadius = hitRadius * INNER_RADIUS_MULTIPLIER;
  if (!performanceMode) {
    const innerGradientKey = `inner_${adjustedColor}_${innerRadius}`;
    let innerGradient = gradientCache.get(innerGradientKey);
    if (!innerGradient) {
      innerGradient = ctx.createRadialGradient(x, y, 0, x, y, innerRadius);
      innerGradient.addColorStop(
        INNER_GRADIENT_STOP_POSITIONS[0],
        getCachedColor(adjustedColor, INNER_GRADIENT_BRIGHTNESS_VALUES[0], 0)
      );
      innerGradient.addColorStop(
        INNER_GRADIENT_STOP_POSITIONS[1],
        getCachedColor(adjustedColor, INNER_GRADIENT_BRIGHTNESS_VALUES[1], 0)
      );
      innerGradient.addColorStop(
        INNER_GRADIENT_STOP_POSITIONS[2],
        getCachedColor(adjustedColor, INNER_GRADIENT_BRIGHTNESS_VALUES[2], 0)
      );
      gradientCache.set(innerGradientKey, innerGradient);
    }
    ctx.fillStyle = innerGradient;
  } else {
    ctx.fillStyle = getCachedColor(adjustedColor, INNER_FALLBACK_BRIGHTNESS, 0);
  }

  ctx.globalAlpha = opacity * INNER_CIRCLE_OPACITY;
  buildShapePath(ctx, shape, x, y, innerRadius);
  ctx.fill();

  if (baseOpacity > 0.15) {
    const baseFontSize = isMobile
      ? MOBILE_BASE_FONT_SIZE
      : DESKTOP_BASE_FONT_SIZE;
    const fontSize = Math.floor(baseFontSize * scale * responsiveScale);

    ctx.font = `bold ${fontSize}px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const textOpacity = Math.min(1, opacity * TEXT_OPACITY_MULTIPLIER);

    if (isNextInSequence) {
      const discRadius = fontSize * DISC_RADIUS_MULTIPLIER;
      ctx.globalAlpha = textOpacity * NEXT_SEQUENCE_DISC_OPACITY;
      ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
      ctx.beginPath();
      ctx.arc(x, y, discRadius, 0, PI2);
      ctx.fill();

      ctx.globalAlpha = textOpacity * NEXT_SEQUENCE_TEXT_OPACITY;
      ctx.fillStyle = "#000000";
      ctx.fillText(number.toString(), x, y);
    } else {
      const discRadius = fontSize * DISC_RADIUS_MULTIPLIER;
      const discOpacity = belongsToNextGroup
        ? FOCUS_GROUP_DISC_OPACITY
        : NON_FOCUS_GROUP_DISC_OPACITY;

      ctx.globalAlpha = textOpacity * discOpacity;
      ctx.fillStyle = `rgba(255, 255, 255, ${TEXT_DISC_BACKGROUND_OPACITY})`;
      ctx.beginPath();
      ctx.arc(x, y, discRadius, 0, PI2);
      ctx.fill();

      const numberOpacity = belongsToNextGroup
        ? FOCUS_GROUP_TEXT_OPACITY
        : NON_FOCUS_GROUP_TEXT_OPACITY;
      ctx.globalAlpha = textOpacity * numberOpacity;
      ctx.fillStyle = "#000000";
      ctx.fillText(number.toString(), x, y);
    }
  }

  ctx.restore();
};
