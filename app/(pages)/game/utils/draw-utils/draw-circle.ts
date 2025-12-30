import type { ClickablePoint } from '../../../../lib/types/game-canvas-types';
import { adjustColor } from '../color-utils';

// Simplified constants for better performance
const DESATURATION_NON_FOCUS = 0.8;
const BRIGHTNESS_REDUCTION_NON_FOCUS = -80;
const FADE_OUT_MISS_DURATION = 250;
const FADE_OUT_HIT_DURATION = 80;
const MIN_RESPONSIVE_SCALE = 0.7;
const MAX_RESPONSIVE_SCALE = 1.1;
const MOBILE_CANVAS_DIVISOR = 350;
const DESKTOP_CANVAS_DIVISOR = 700;
const MOBILE_MIN_OPACITY = 0.5;
const MOBILE_SCALE_BASE = 0.7;
const MOBILE_SCALE_MULTIPLIER = 0.3;
const DESKTOP_MIN_OPACITY = 0.85;
const DESKTOP_OPACITY_MULTIPLIER = 0.6;
const DESKTOP_SCALE_BASE = 0.4;
const DESKTOP_SCALE_MULTIPLIER = 0.6;
const APPROACH_SCALE_BASE = 2.2;
const APPROACH_SCALE_REDUCTION = 1.2;
const HIT_SCALE_EXPANSION = 0.3;
const MISS_OPACITY_REDUCTION = 0.4;
const MISS_SCALE_FACTOR = 0.8;
const FADE_PROGRESS_SCALE_FACTOR = 0.03;

// Multiplier for active group focus
const GROUP_FOCUS_MULTIPLIER_ACTIVE = 1.0;
// Multiplier for inactive group focus
const GROUP_FOCUS_MULTIPLIER_INACTIVE = 0.25;

// Frequency of the pulse animation - increased for smoother movement
const PULSE_FREQUENCY = 0.03;
// Scale multiplier for pulse animation - reduced for subtlety
const PULSE_SCALE_MULTIPLIER = 0.05;

// Minimum base radius for circles - smaller for crisp mobile rendering
const MIN_BASE_RADIUS = 18;
// Maximum base radius for circles - reduced for mobile optimization
const MAX_BASE_RADIUS = 36;
// Base radius for circles on mobile devices - optimized for touch targets & visibility
export const MOBILE_BASE_RADIUS = 28;
// Base radius for circles on desktop devices
export const DESKTOP_BASE_RADIUS = 38;

// Time threshold for approach circle visibility
const APPROACH_CIRCLE_TIME_THRESHOLD = 0.3;
// Scale threshold for approach circle visibility
const APPROACH_CIRCLE_SCALE_THRESHOLD = 1.0;
// Opacity for next sequence approach circle
const APPROACH_CIRCLE_NEXT_OPACITY = 0.9;
// Opacity for normal approach circle
const APPROACH_CIRCLE_NORMAL_OPACITY = 0.7;
// Line width for approach circles on mobile devices - thinner for crisp rendering
const MOBILE_APPROACH_LINE_WIDTH = 3;
// Line width for approach circles on desktop devices
const DESKTOP_APPROACH_LINE_WIDTH = 4;
// Line width for normal circles on mobile devices - thinner for crisp rendering
const MOBILE_NORMAL_LINE_WIDTH = 1.5;
// Line width for normal circles on desktop devices
const DESKTOP_NORMAL_LINE_WIDTH = 2.5;
// Shadow blur for approach circles - reduced for performance
const APPROACH_SHADOW_BLUR = 8;

// Multiplier for gradient offset
const GRADIENT_OFFSET_MULTIPLIER = 0.3;
// Multiplier for gradient radius
const GRADIENT_RADIUS_MULTIPLIER = 1.1;
// Brightness values for gradient stops
const GRADIENT_BRIGHTNESS_VALUES = [120, 60, -60];
// Position values for gradient stops
const GRADIENT_STOP_POSITIONS = [0, 0.3, 0.7, 1];

// Border width for next sequence circles
const NEXT_SEQUENCE_BORDER_WIDTH = 6;
// Border width for normal circles
const NORMAL_BORDER_WIDTH = 2;
// Brightness adjustment for borders
const BORDER_BRIGHTNESS_ADJUSTMENT = 100;
// Shadow blur for borders
const BORDER_SHADOW_BLUR = 6;
// Base opacity for borders
const BORDER_OPACITY_BASE = 0.8;
// Pulse multiplier for borders
const BORDER_PULSE_MULTIPLIER = 0.2;

// Multiplier for inner circle radius
const INNER_RADIUS_MULTIPLIER = 0.65;
// Opacity for inner circles
const INNER_CIRCLE_OPACITY = 0.9;
// Brightness values for inner gradient stops
const INNER_GRADIENT_BRIGHTNESS_VALUES = [180, 100, 40];
// Position values for inner gradient stops
const INNER_GRADIENT_STOP_POSITIONS = [0, 0.5, 1];
// Fallback brightness for inner circles in performance mode
const INNER_FALLBACK_BRIGHTNESS = 50;

const PI2 = Math.PI * 2;

// Caches for performance optimization
const colorCache = new Map<string, string>();
const gradientCache = new Map<string, CanvasGradient>();
const pathCache = new Map<string, Path2D>();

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

function getCachedGradient(
  ctx: CanvasRenderingContext2D,
  key: string,
  x: number,
  y: number,
  radius: number,
  color: string,
  type: 'main' | 'inner'
): CanvasGradient {
  const cacheKey = `${key}_${x}_${y}_${radius}_${color}_${type}`;
  if (!gradientCache.has(cacheKey)) {
    let gradient: CanvasGradient;

    if (type === 'main') {
      gradient = ctx.createRadialGradient(
        x - radius * GRADIENT_OFFSET_MULTIPLIER,
        y - radius * GRADIENT_OFFSET_MULTIPLIER,
        0,
        x,
        y,
        radius * GRADIENT_RADIUS_MULTIPLIER
      );
      gradient.addColorStop(
        GRADIENT_STOP_POSITIONS[0],
        getCachedColor(color, GRADIENT_BRIGHTNESS_VALUES[0], 0)
      );
      gradient.addColorStop(
        GRADIENT_STOP_POSITIONS[1],
        getCachedColor(color, GRADIENT_BRIGHTNESS_VALUES[1], 0)
      );
      gradient.addColorStop(GRADIENT_STOP_POSITIONS[2], color);
      gradient.addColorStop(
        GRADIENT_STOP_POSITIONS[3],
        getCachedColor(color, GRADIENT_BRIGHTNESS_VALUES[2], 0)
      );
    } else {
      gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(
        INNER_GRADIENT_STOP_POSITIONS[0],
        getCachedColor(color, INNER_GRADIENT_BRIGHTNESS_VALUES[0], 0)
      );
      gradient.addColorStop(
        INNER_GRADIENT_STOP_POSITIONS[1],
        getCachedColor(color, INNER_GRADIENT_BRIGHTNESS_VALUES[1], 0)
      );
      gradient.addColorStop(
        INNER_GRADIENT_STOP_POSITIONS[2],
        getCachedColor(color, INNER_GRADIENT_BRIGHTNESS_VALUES[2], 0)
      );
    }

    gradientCache.set(cacheKey, gradient);
  }
  return gradientCache.get(cacheKey)!;
}

function getCachedPath(
  shape: number,
  x: number,
  y: number,
  radius: number
): Path2D {
  const key = `${shape}_${x}_${y}_${radius}`;
  if (!pathCache.has(key)) {
    const path = new Path2D();

    if (shape === 0) {
      // Circle
      path.arc(x, y, radius, 0, PI2);
    } else if (shape === 1) {
      // Diamond
      path.moveTo(x, y - radius);
      path.lineTo(x + radius, y);
      path.lineTo(x, y + radius);
      path.lineTo(x - radius, y);
      path.closePath();
    } else {
      // Hexagon
      const angleStep = Math.PI / 3;
      path.moveTo(x + radius, y);
      for (let i = 1; i < 6; i++) {
        const angle = i * angleStep;
        const pointX = x + Math.cos(angle) * radius;
        const pointY = y + Math.sin(angle) * radius;
        path.lineTo(pointX, pointY);
      }
      path.closePath();
    }

    pathCache.set(key, path);
  }
  return pathCache.get(key)!;
}

// Optimized font sizes for high-DPI displays
const MOBILE_BASE_FONT_SIZE = 16;
const DESKTOP_BASE_FONT_SIZE = 22;
const FONT_FAMILY = 'system-ui, -apple-system, Arial, sans-serif';
const TEXT_OPACITY_MULTIPLIER = 1.5;
const DISC_RADIUS_MULTIPLIER = 0.65;

const NEXT_SEQUENCE_DISC_OPACITY = 0.8;
const NEXT_SEQUENCE_TEXT_OPACITY = 1.0;

const FOCUS_GROUP_DISC_OPACITY = 0.5;
const NON_FOCUS_GROUP_DISC_OPACITY = 0.25;
const FOCUS_GROUP_TEXT_OPACITY = 0.7;
const NON_FOCUS_GROUP_TEXT_OPACITY = 0.4;
const TEXT_DISC_BACKGROUND_OPACITY = 0.7;

// Cache for responsive scale calculation
let lastCanvasWidth = 0;
let lastCanvasHeight = 0;
let cachedResponsiveScale = 1;
let cachedIsMobile = false;

// Clear caches periodically to prevent memory leaks
const CACHE_CLEANUP_INTERVAL = 30000; // 30 seconds
let lastCacheCleanup = Date.now();

function cleanupCaches() {
  const now = Date.now();
  if (now - lastCacheCleanup > CACHE_CLEANUP_INTERVAL) {
    // Clear color cache if it gets too large
    if (colorCache.size > 1000) {
      colorCache.clear();
    }

    // Clear gradient cache if it gets too large
    if (gradientCache.size > 500) {
      gradientCache.clear();
    }

    // Clear path cache if it gets too large
    if (pathCache.size > 1000) {
      pathCache.clear();
    }

    lastCacheCleanup = now;
  }
}

export const drawCircle = (
  ctx: CanvasRenderingContext2D,
  point: ClickablePoint,
  currentTime: number,
  appearTime: number,
  hitWindow: number,
  nextGroupId: string | undefined,
  isMobile: boolean,
  performanceMode: boolean,
  isEditing?: boolean
) => {
  const {
    time,
    number,
    groupNumber,
    wasClicked,
    color,
    isNextInSequence,
    groupId,
    clickTime,
  } = point;

  if (
    !isEditing &&
    wasClicked &&
    clickTime &&
    currentTime - clickTime > FADE_OUT_HIT_DURATION
  ) {
    return;
  }

  const belongsToNextGroup = groupId === nextGroupId;
  const shape = groupNumber % 3;
  const canvas = ctx.canvas;

  // Periodically clean up caches to prevent memory leaks
  cleanupCaches();

  // Calculate display dimensions (CSS pixels) for DPI-aware rendering
  const dpr = cachedDpr;
  const displayWidth = canvas.width / dpr;
  const displayHeight = canvas.height / dpr;

  // Cache responsive scale calculation - use display dimensions
  if (
    displayWidth !== lastCanvasWidth ||
    displayHeight !== lastCanvasHeight ||
    isMobile !== cachedIsMobile
  ) {
    cachedResponsiveScale = Math.min(
      Math.max(
        displayWidth /
          (isMobile ? MOBILE_CANVAS_DIVISOR : DESKTOP_CANVAS_DIVISOR),
        MIN_RESPONSIVE_SCALE
      ),
      MAX_RESPONSIVE_SCALE
    );
    lastCanvasWidth = displayWidth;
    lastCanvasHeight = displayHeight;
    cachedIsMobile = isMobile;
  }

  // Use display dimensions for coordinates (the context is already scaled)
  const x = point.x * displayWidth;
  const y = point.y * displayHeight;

  if (!Number.isFinite(x) || !Number.isFinite(y)) return;

  const timeDiff = time - currentTime;

  if (
    !isEditing &&
    !wasClicked &&
    (timeDiff > appearTime || timeDiff < -(hitWindow + FADE_OUT_MISS_DURATION))
  ) {
    return;
  }

  // Cache adjusted color
  let adjustedColor = color;
  if (!belongsToNextGroup) {
    adjustedColor = getCachedColor(
      color,
      BRIGHTNESS_REDUCTION_NON_FOCUS,
      DESATURATION_NON_FOCUS
    );
  }

  // Prevent interaction feedback for inactive groups
  const isInactiveGroup = !belongsToNextGroup && !isNextInSequence;

  let opacity = 1;
  let scale = 1;
  let approachScale = 1;
  let pulse = 0;

  if (!isEditing) {
    // Optimize animation calculations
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
  }

  let hitAnimationProgress = -1;
  if (wasClicked) {
    if (clickTime) {
      const timeSinceBeat = currentTime - clickTime;
      if (timeSinceBeat < FADE_OUT_HIT_DURATION) {
        hitAnimationProgress = timeSinceBeat / FADE_OUT_HIT_DURATION;
        const easedProgress = 1 - Math.pow(1 - hitAnimationProgress, 3);
        opacity = Math.max(0, 1 - easedProgress);
        scale = 1 + easedProgress * HIT_SCALE_EXPANSION;
        approachScale = 1;
      } else {
        opacity = 0;
        return;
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

  if (!isEditing && isNextInSequence) {
    const timeToHit = time - currentTime;

    if (timeToHit <= 300 && timeToHit >= -150) {
      // Extended window for smoother rhythm
      const beatProximity = Math.max(0, 1 - Math.abs(timeToHit) / 300);
      const enhancedPulseFreq = PULSE_FREQUENCY * (1 + beatProximity * 1.5); // Reduced multiplier
      pulse = (Math.sin(currentTime * enhancedPulseFreq) + 1) * 0.5;
      const pulseIntensity = PULSE_SCALE_MULTIPLIER * (1 + beatProximity * 0.6); // Reduced intensity

      if (!performanceMode) {
        scale *= 1 + pulse * pulseIntensity;
      }
    } else {
      pulse = (Math.sin(currentTime * PULSE_FREQUENCY) + 1) * 0.5;
      if (!performanceMode) {
        scale *= 1 + pulse * PULSE_SCALE_MULTIPLIER;
      }
    }
  }

  const baseRadius = Math.max(
    MIN_BASE_RADIUS,
    Math.min(
      MAX_BASE_RADIUS,
      (isMobile ? MOBILE_BASE_RADIUS : DESKTOP_BASE_RADIUS) *
        cachedResponsiveScale
    )
  );
  const hitRadius = baseRadius * scale;
  const approachRadius = hitRadius * approachScale;

  ctx.save();

  // Draw approach circle with optimized path
  if (
    !isEditing &&
    timeDiff > 0 &&
    timeDiff < appearTime * APPROACH_CIRCLE_TIME_THRESHOLD &&
    approachScale > APPROACH_CIRCLE_SCALE_THRESHOLD
  ) {
    let approachOpacity =
      opacity *
      (isNextInSequence
        ? APPROACH_CIRCLE_NEXT_OPACITY
        : APPROACH_CIRCLE_NORMAL_OPACITY);

    let approachLineWidth = isNextInSequence
      ? isMobile
        ? MOBILE_APPROACH_LINE_WIDTH
        : DESKTOP_APPROACH_LINE_WIDTH
      : isMobile
        ? MOBILE_NORMAL_LINE_WIDTH
        : DESKTOP_NORMAL_LINE_WIDTH;

    if (isNextInSequence) {
      // Make approach circles more prominent when close to hit time
      const timeToHit = timeDiff;
      if (timeToHit <= 300) {
        const beatProximity = Math.max(0, 1 - timeToHit / 300);
        approachOpacity *= 1 + beatProximity * 0.7;
        approachLineWidth *= 1 + beatProximity * 0.5;
      }
    }

    ctx.globalAlpha = Math.min(1, approachOpacity);

    const approachPath = getCachedPath(shape, x, y, approachRadius);
    ctx.strokeStyle = isNextInSequence ? '#ffd700' : adjustedColor;
    ctx.lineWidth = approachLineWidth;

    if (!performanceMode && isNextInSequence) {
      ctx.shadowColor = '#ffd700';
      ctx.shadowBlur =
        APPROACH_SHADOW_BLUR + (timeDiff <= 300 ? (300 - timeDiff) * 0.08 : 0);
    }
    ctx.stroke(approachPath);
    if (!performanceMode) {
      ctx.shadowBlur = 0;
    }
  }

  // Draw main circle with cached gradient/color
  const mainPath = getCachedPath(shape, x, y, hitRadius);

  if (!performanceMode) {
    ctx.fillStyle = getCachedGradient(
      ctx,
      'main',
      x,
      y,
      hitRadius,
      adjustedColor,
      'main'
    );
  } else {
    ctx.fillStyle = adjustedColor;
  }

  ctx.globalAlpha = opacity;
  ctx.fill(mainPath);

  // Hit animation flash effect (only for active groups)
  if (
    !isEditing &&
    hitAnimationProgress >= 0 &&
    hitAnimationProgress < 0.6 &&
    !performanceMode &&
    !isInactiveGroup
  ) {
    const flashProgress = hitAnimationProgress / 0.6;
    ctx.save();
    ctx.globalAlpha = opacity * (1 - flashProgress) * 0.8;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2 + 6 * (1 - flashProgress);
    ctx.shadowColor = '#FFFFFF';
    ctx.shadowBlur = 15;
    ctx.globalCompositeOperation = 'lighter';
    ctx.stroke(mainPath);
    ctx.restore();
  }

  ctx.globalAlpha = opacity;

  // Draw border with optimized styling
  if (!performanceMode && isNextInSequence && opacity > 0.5) {
    const timeToHit = time - currentTime;
    let borderIntensity = 1;
    let shadowBlurAmount = 20;

    if (timeToHit <= 200 && timeToHit >= -100) {
      const beatProximity = Math.max(0, 1 - Math.abs(timeToHit) / 200);
      borderIntensity = 1 + beatProximity * 0.7;
      shadowBlurAmount = 20 + beatProximity * 15;

      // Add pulsing effect when close to hit time for better timing feedback
      if (timeToHit <= 100) {
        const pulseEffect =
          0.3 * Math.sin(currentTime * 0.01) * (1 - timeToHit / 100);
        borderIntensity += pulseEffect;
      }
    }

    ctx.strokeStyle = `rgba(255, 255, 255, ${borderIntensity})`;
    ctx.lineWidth = NEXT_SEQUENCE_BORDER_WIDTH * borderIntensity;
    ctx.shadowColor = '#FFFFFF';
    ctx.shadowBlur = shadowBlurAmount;
    ctx.stroke(mainPath);

    const pulseOpacity =
      opacity *
      (BORDER_OPACITY_BASE + pulse * BORDER_PULSE_MULTIPLIER * borderIntensity);
    ctx.globalAlpha = Math.min(1, pulseOpacity);
    ctx.shadowBlur = 0;
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.6 * borderIntensity})`;
    ctx.lineWidth = 2 * borderIntensity;
    const outerPath = getCachedPath(
      shape,
      x,
      y,
      hitRadius * (1.1 + (borderIntensity - 1) * 0.1)
    );
    ctx.stroke(outerPath);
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
    ctx.stroke(mainPath);
  }

  ctx.shadowBlur = 0;

  // Draw inner circle with cached gradient
  const innerRadius = hitRadius * INNER_RADIUS_MULTIPLIER;
  const innerPath = getCachedPath(shape, x, y, innerRadius);

  if (!performanceMode) {
    ctx.fillStyle = getCachedGradient(
      ctx,
      'inner',
      x,
      y,
      innerRadius,
      adjustedColor,
      'inner'
    );
  } else {
    ctx.fillStyle = getCachedColor(adjustedColor, INNER_FALLBACK_BRIGHTNESS, 0);
  }

  ctx.globalAlpha = opacity * INNER_CIRCLE_OPACITY;
  ctx.fill(innerPath);

  // Draw text with optimized font handling
  if (baseOpacity > 0.15) {
    const baseFontSize = isMobile
      ? MOBILE_BASE_FONT_SIZE
      : DESKTOP_BASE_FONT_SIZE;
    const fontSize = Math.floor(baseFontSize * scale * cachedResponsiveScale);

    ctx.font = `bold ${fontSize}px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const textOpacity = Math.min(1, opacity * TEXT_OPACITY_MULTIPLIER);
    const discRadius = fontSize * DISC_RADIUS_MULTIPLIER;

    if (isNextInSequence) {
      ctx.globalAlpha = textOpacity * NEXT_SEQUENCE_DISC_OPACITY;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.beginPath();
      ctx.arc(x, y, discRadius, 0, PI2);
      ctx.fill();

      ctx.globalAlpha = textOpacity * NEXT_SEQUENCE_TEXT_OPACITY;
      ctx.fillStyle = '#000000';
      ctx.fillText(number.toString(), x, y);
    } else {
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
      ctx.fillStyle = '#000000';
      ctx.fillText(number.toString(), x, y);
    }
  }

  ctx.restore();
};

// Cache DPI for performance
let cachedDpr = 1;
if (typeof globalThis.window !== 'undefined') {
  cachedDpr = Math.min(globalThis.window.devicePixelRatio || 1, 3);
}

export function getResponsiveScale(
  canvasWidth: number,
  isMobile: boolean
): number {
  // For high-DPI displays, the canvas width is already scaled
  // We need to calculate based on CSS pixels, not canvas pixels
  const displayWidth = canvasWidth / cachedDpr;

  if (isMobile) {
    // More aggressive scaling for mobile - smaller circles on small screens
    // Range: 300-500px CSS width maps to 0.7-1.0 scale
    return (
      0.7 +
      ((Math.min(Math.max(displayWidth, 300), 500) - 300) / (500 - 300)) * 0.3
    );
  }
  // Desktop scaling - optimized for larger screens
  return (
    0.75 +
    ((Math.min(Math.max(displayWidth, 800), 1600) - 800) / (1600 - 800)) * 0.6
  );
}
