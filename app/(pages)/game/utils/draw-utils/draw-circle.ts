import type { ClickablePoint } from '../../../../lib/types/game-canvas-types';
import { ShapeType } from '../../../../lib/types/game-shape';
import { adjustColor } from '../color-utils';
import { generateShapePath } from '../shape-path-generator';

// Constants for balanced visuals
const DESATURATION_NON_FOCUS = 0.6;
const BRIGHTNESS_REDUCTION_NON_FOCUS = -50;
const FADE_OUT_MISS_DURATION = 350;
const FADE_OUT_HIT_DURATION = 180;
const MIN_RESPONSIVE_SCALE = 0.7;
const MAX_RESPONSIVE_SCALE = 1.1;
const MOBILE_CANVAS_DIVISOR = 350;
const DESKTOP_CANVAS_DIVISOR = 700;
const MOBILE_MIN_OPACITY = 0.55;
const MOBILE_SCALE_BASE = 0.8;
const MOBILE_SCALE_MULTIPLIER = 0.2;
const DESKTOP_MIN_OPACITY = 0.6;
const DESKTOP_OPACITY_MULTIPLIER = 0.4;
const DESKTOP_SCALE_BASE = 0.7;
const DESKTOP_SCALE_MULTIPLIER = 0.3;
const HIT_SCALE_EXPANSION = 0.25;
const MISS_OPACITY_REDUCTION = 0.45;
const MISS_SCALE_FACTOR = 0.88;
const FADE_PROGRESS_SCALE_FACTOR = 0.015;

// Multiplier for active group focus
const GROUP_FOCUS_MULTIPLIER_ACTIVE = 1.0;
// Multiplier for inactive group focus (higher so all notes show circles/animations when not clicking)
const GROUP_FOCUS_MULTIPLIER_INACTIVE = 0.95;

// Frequency of the pulse animation
const PULSE_FREQUENCY = 0.006;
// Scale multiplier for pulse animation
const PULSE_SCALE_MULTIPLIER = 0.03;

// Minimum base radius for circles (increased for better visibility)
const MIN_BASE_RADIUS = 28;
// Maximum base radius for circles
const MAX_BASE_RADIUS = 56;
// Base radius for circles on mobile devices
export const MOBILE_BASE_RADIUS = 38;
// Base radius for circles on desktop devices
export const DESKTOP_BASE_RADIUS = 52;

// Approach circle: larger ring that shrinks to the note (visible for full approach)
const APPROACH_SCALE_BASE = 2.8;
const APPROACH_SCALE_REDUCTION = 1.8;
// Show approach circle for the full approach window (all notes)
const APPROACH_CIRCLE_TIME_THRESHOLD = 1.0;
const APPROACH_CIRCLE_SCALE_THRESHOLD = 0.95;
// Opacity for next sequence approach circle
const APPROACH_CIRCLE_NEXT_OPACITY = 0.88;
// Opacity for normal approach circle
const APPROACH_CIRCLE_NORMAL_OPACITY = 0.65;
// Line width for approach circles (thicker ring)
const MOBILE_APPROACH_LINE_WIDTH = 3.5;
const DESKTOP_APPROACH_LINE_WIDTH = 4.5;
// Line width for normal (non-next) approach circles
const MOBILE_NORMAL_LINE_WIDTH = 2.5;
const DESKTOP_NORMAL_LINE_WIDTH = 3;
// Shadow blur for approach circles (more visible glow)
const APPROACH_SHADOW_BLUR = 14;

// Multiplier for gradient offset
const GRADIENT_OFFSET_MULTIPLIER = 0.3;
// Multiplier for gradient radius
const GRADIENT_RADIUS_MULTIPLIER = 1.1;
// Brightness values for gradient stops
const GRADIENT_BRIGHTNESS_VALUES = [110, 50, -35];
// Position values for gradient stops
const GRADIENT_STOP_POSITIONS = [0, 0.3, 0.7, 1];

// Border width for next sequence circles
const NEXT_SEQUENCE_BORDER_WIDTH = 3;
// Border width for normal circles
const NORMAL_BORDER_WIDTH = 2;
// Brightness adjustment for borders
const BORDER_BRIGHTNESS_ADJUSTMENT = 90;
// Shadow blur for borders
const BORDER_SHADOW_BLUR = 6;

// Multiplier for inner circle radius
const INNER_RADIUS_MULTIPLIER = 0.58;
// Opacity for inner circles
const INNER_CIRCLE_OPACITY = 0.88;
// Brightness values for inner gradient stops
const INNER_GRADIENT_BRIGHTNESS_VALUES = [160, 90, 35];
// Position values for inner gradient stops
const INNER_GRADIENT_STOP_POSITIONS = [0, 0.5, 1];
// Fallback brightness for inner circles in performance mode
const INNER_FALLBACK_BRIGHTNESS = 45;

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

const MIN_GRADIENT_RADIUS = 1;

// Cache gradient by (color, type, radius) only - gradient is defined at origin (0,0).
// Draw with ctx.translate(x,y) so we reuse the same gradient for all circles.
function getCachedGradient(
  ctx: CanvasRenderingContext2D,
  radius: number,
  color: string,
  type: 'main' | 'inner'
): CanvasGradient {
  const safeRadius = Math.max(
    MIN_GRADIENT_RADIUS,
    Math.round(Number(radius) || MIN_GRADIENT_RADIUS)
  );
  const cacheKey = `${color}_${type}_${safeRadius}`;
  if (!gradientCache.has(cacheKey)) {
    let gradient: CanvasGradient;
    const cx = 0;
    const cy = 0;

    if (type === 'main') {
      gradient = ctx.createRadialGradient(
        cx - safeRadius * GRADIENT_OFFSET_MULTIPLIER,
        cy - safeRadius * GRADIENT_OFFSET_MULTIPLIER,
        0,
        cx,
        cy,
        safeRadius * GRADIENT_RADIUS_MULTIPLIER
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
      gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, safeRadius);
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

// Cache path by (shapeType, radius) only - path is centered at origin (0,0).
// Draw with ctx.translate(x,y) so we reuse the same path for all circles.
function getCachedPath(shapeType: ShapeType, radius: number): Path2D {
  const safeRadius = Math.max(
    MIN_GRADIENT_RADIUS,
    Math.round(Number(radius) || MIN_GRADIENT_RADIUS)
  );
  const key = `${shapeType}_${safeRadius}`;
  if (!pathCache.has(key)) {
    const path = generateShapePath(shapeType, safeRadius);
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

// Clear caches periodically to prevent memory growth
const CACHE_CLEANUP_INTERVAL = 10000; // 10 seconds
let lastCacheCleanup = Date.now();

function cleanupCaches() {
  const now = Date.now();
  if (now - lastCacheCleanup > CACHE_CLEANUP_INTERVAL) {
    if (colorCache.size > 200) colorCache.clear();
    if (gradientCache.size > 150) gradientCache.clear();
    if (pathCache.size > 50) pathCache.clear();
    lastCacheCleanup = now;
  }
}

// Size by note type: graves (bass) larger, médios (mid) medium, agudos (treble) smaller
const NOTE_TYPE_SIZE: Record<'bass' | 'mid' | 'treble' | 'full', number> = {
  bass: 0.88,
  mid: 0.6,
  treble: 0.35,
  full: 0.6,
};

/**
 * Base radius for a note: graves (bass) larger, médios (mid) medium, agudos (treble) smaller.
 * Intensity adds a small variation on top. Used for drawing and for Studio hit detection.
 */
export function getBaseRadiusForPoint(
  point: ClickablePoint,
  _isMobile: boolean,
  responsiveScale: number
): number {
  const noteFactor = NOTE_TYPE_SIZE[point.noteType] ?? 0.6;
  const raw =
    point.intensity ??
    0.25 + 0.7 * (((point.groupNumber * 11 + (point.number ?? 0)) % 101) / 100);
  const intensity = Math.max(0, raw);
  const sizeFactor = Math.max(0, noteFactor + (intensity - 1.0) * 0.8);
  const baseFromSize =
    MIN_BASE_RADIUS + (MAX_BASE_RADIUS - MIN_BASE_RADIUS) * sizeFactor;
  return Math.max(MIN_BASE_RADIUS, baseFromSize * responsiveScale);
}

const drawTaikoFace = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  opacity: number,
  wasClicked: boolean,
  hitAnimationProgress: number
) => {
  const eyeOffset = radius * 0.35;
  const eyeWidth = radius * 0.18;
  // Animate eye height only when clicked, otherwise static
  const eyeHeight = wasClicked
    ? Math.max(0.1, radius * 0.22 * (1 + hitAnimationProgress * 0.5))
    : radius * 0.22;
  const mouthY = y + radius * 0.25;
  const mouthWidth = radius * 0.4;
  const mouthHeight = radius * 0.15;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.fillStyle = '#FFFFFF'; // White lines/features as requested

  // Draw Eyes (Ovals)
  // Left Eye
  ctx.beginPath();
  ctx.ellipse(
    x - eyeOffset,
    y - radius * 0.1,
    Math.max(0.1, eyeWidth),
    Math.max(0.1, eyeHeight),
    0,
    0,
    PI2
  );
  ctx.fill();

  // Right Eye
  ctx.beginPath();
  ctx.ellipse(
    x + eyeOffset,
    y - radius * 0.1,
    Math.max(0.1, eyeWidth),
    Math.max(0.1, eyeHeight),
    0,
    0,
    PI2
  );
  ctx.fill();

  // Draw Mouth (Animated based on hit proximity)
  // Expression changes when near hit
  ctx.beginPath();
  ctx.lineWidth = radius * 0.1;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#FFFFFF'; // White lines

  if (wasClicked) {
    // "Wa" expression - small circle or open mouth only on click
    const waRadius = Math.max(
      0.1,
      mouthHeight * (1 + hitAnimationProgress * 0.8)
    );
    ctx.arc(x, mouthY + mouthHeight * 0.5, waRadius, 0, PI2);
    ctx.stroke();
  } else {
    // Classic smile
    ctx.moveTo(x - mouthWidth * 0.5, mouthY);
    ctx.quadraticCurveTo(
      x,
      mouthY + mouthHeight * 2,
      x + mouthWidth * 0.5,
      mouthY
    );
    ctx.stroke();
  }

  ctx.restore();
};

export const drawCircle = (
  ctx: CanvasRenderingContext2D,
  point: ClickablePoint,
  currentTime: number,
  appearTime: number,
  hitWindow: number,
  nextGroupId: string | undefined,
  isMobile: boolean,
  performanceMode: boolean,
  theme: any,
  shapeTheme?: any,
  isEditing?: boolean,
  isSpecialModeActive?: boolean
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
    isGem,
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
  const shapeIndex = groupNumber % 3;

  const defaultColors = {
    circle: '#ef4444',
    triangle: '#3b82f6',
    hexagon: '#10b981',
  };
  const colors = theme?.colors || defaultColors;
  const shapeColors = [colors.circle, colors.triangle, colors.hexagon];
  let themeColor = shapeColors[shapeIndex] || color;

  // Make Gem triggers distinct with a golden color
  if (isGem && !isSpecialModeActive) {
    themeColor = '#FFD700'; // Gold
  }

  const shapeTypes: ShapeType[] = shapeTheme?.shapes
    ? [
        shapeTheme.shapes.circle,
        shapeTheme.shapes.triangle,
        shapeTheme.shapes.hexagon,
      ]
    : ['circle', 'diamond', 'hexagon'];
  let shapeType = shapeTypes[shapeIndex];

  // Specific overrides for Gem and Taiko mode
  if (isGem || isSpecialModeActive) {
    // We use the 'gem' shape type for the Taiko/Fever visuals
    shapeType = 'gem';
  }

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

  const exceededAppearWindow = timeDiff > appearTime && !belongsToNextGroup;
  const exceededFadeWindow = timeDiff < -(hitWindow + FADE_OUT_MISS_DURATION);

  if (
    !isEditing &&
    !wasClicked &&
    (exceededAppearWindow || exceededFadeWindow)
  ) {
    return;
  }

  // Cache adjusted color
  let adjustedColor = themeColor;
  if (!belongsToNextGroup) {
    adjustedColor = getCachedColor(
      themeColor,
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

  // Pulse for all approaching notes (timeDiff > 0), not only next-in-sequence
  if (!isEditing && timeDiff > 0 && !performanceMode) {
    const timeToHit = time - currentTime;
    const isNext = isNextInSequence;

    if (timeToHit <= 300 && timeToHit >= -150) {
      const beatProximity = Math.max(0, 1 - Math.abs(timeToHit) / 300);
      const enhancedPulseFreq = PULSE_FREQUENCY * (1 + beatProximity * 1.5);
      pulse = (Math.sin(currentTime * enhancedPulseFreq) + 1) * 0.5;
      const pulseIntensity =
        PULSE_SCALE_MULTIPLIER * (1 + beatProximity * 0.6) * (isNext ? 1 : 0.7);

      scale *= 1 + pulse * pulseIntensity;
    } else {
      pulse = (Math.sin(currentTime * PULSE_FREQUENCY) + 1) * 0.5;
      const pulseScale = PULSE_SCALE_MULTIPLIER * (isNext ? 1 : 0.7);
      scale *= 1 + pulse * pulseScale;
    }
  }

  const baseRadius = getBaseRadiusForPoint(
    point,
    isMobile,
    cachedResponsiveScale
  );
  const hitRadius = Math.max(MIN_GRADIENT_RADIUS, baseRadius * scale);
  const approachRadius = hitRadius * approachScale;

  ctx.save();

  // Draw approach circle (smooth contracting ring)
  if (
    !isEditing &&
    timeDiff > 0 &&
    timeDiff < appearTime * APPROACH_CIRCLE_TIME_THRESHOLD &&
    approachScale > APPROACH_CIRCLE_SCALE_THRESHOLD
  ) {
    const approachOpacity = Math.max(
      0.4,
      opacity *
        (isNextInSequence
          ? APPROACH_CIRCLE_NEXT_OPACITY
          : APPROACH_CIRCLE_NORMAL_OPACITY)
    );

    const approachLineWidth = isNextInSequence
      ? isMobile
        ? MOBILE_APPROACH_LINE_WIDTH
        : DESKTOP_APPROACH_LINE_WIDTH
      : isMobile
        ? MOBILE_NORMAL_LINE_WIDTH
        : DESKTOP_NORMAL_LINE_WIDTH;

    ctx.globalAlpha = Math.min(1, approachOpacity);

    // Draw approach circle
    ctx.beginPath();
    ctx.arc(x, y, approachRadius, 0, PI2);
    ctx.strokeStyle = isNextInSequence ? '#ffd700' : adjustedColor;
    ctx.lineWidth = approachLineWidth;

    if (!performanceMode && isNextInSequence) {
      ctx.shadowColor = '#ffd700';
      ctx.shadowBlur = APPROACH_SHADOW_BLUR;
    }
    ctx.stroke();

    if (!performanceMode) {
      ctx.shadowBlur = 0;
    }
  }

  // Draw main circle with cached gradient/color (path and gradient at origin, translate to x,y)
  ctx.globalAlpha = opacity;
  ctx.save();
  ctx.translate(x, y);

  if (shapeType === 'gem') {
    // Gem (Taiko-style) body - solid color with thick robust border
    ctx.fillStyle = adjustedColor;
    ctx.fill(getCachedPath(shapeType, hitRadius));
  } else {
    if (!performanceMode) {
      ctx.fillStyle = getCachedGradient(ctx, hitRadius, adjustedColor, 'main');
    } else {
      ctx.fillStyle = adjustedColor;
    }
    ctx.fill(getCachedPath(shapeType, hitRadius));
  }
  ctx.restore();

  // Hit animation with expanding ring
  if (
    !isEditing &&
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
    ctx.arc(x, y, hitRadius * (1 + hitAnimationProgress * 0.4), 0, PI2);
    ctx.stroke();

    // Brief flash in center
    if (hitAnimationProgress < 0.3) {
      const flashIntensity = 1 - hitAnimationProgress / 0.3;
      ctx.globalAlpha = flashIntensity * 0.4;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(x, y, hitRadius * 0.6, 0, PI2);
      ctx.fill();
    }

    ctx.restore();
  }

  ctx.globalAlpha = opacity;

  // Draw border with appropriate styling (path is at origin, translate to x,y)
  ctx.save();
  ctx.translate(x, y);
  const borderPath = getCachedPath(shapeType, hitRadius);

  if (shapeType === 'gem') {
    // Thick robust border for Taiko
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = Math.max(4, hitRadius * 0.15);
    ctx.stroke(borderPath);

    // Inner highlight border
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(2, hitRadius * 0.08);
    ctx.globalAlpha = opacity * 0.3;
    ctx.stroke(getCachedPath(shapeType, hitRadius - ctx.lineWidth));
  } else if (!performanceMode && isNextInSequence && opacity > 0.4) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.lineWidth = NEXT_SEQUENCE_BORDER_WIDTH;
    ctx.shadowColor = '#FFFFFF';
    ctx.shadowBlur = 8;
    ctx.stroke(borderPath);
    ctx.shadowBlur = 0;
  } else if (belongsToNextGroup) {
    ctx.strokeStyle = getCachedColor(
      adjustedColor,
      BORDER_BRIGHTNESS_ADJUSTMENT + 10,
      0
    );
    ctx.lineWidth = NORMAL_BORDER_WIDTH + 0.5;
    if (!performanceMode) {
      ctx.shadowColor = adjustedColor;
      ctx.shadowBlur = BORDER_SHADOW_BLUR;
    }
    ctx.stroke(borderPath);
    ctx.shadowBlur = 0;
  } else {
    ctx.strokeStyle = getCachedColor(
      adjustedColor,
      BORDER_BRIGHTNESS_ADJUSTMENT,
      0
    );
    ctx.lineWidth = NORMAL_BORDER_WIDTH;
    if (!performanceMode) {
      ctx.shadowColor = adjustedColor;
      ctx.shadowBlur = BORDER_SHADOW_BLUR * 0.6;
    }
    ctx.stroke(borderPath);
    ctx.shadowBlur = 0;
  }
  ctx.restore();

  ctx.shadowBlur = 0;

  if (shapeType === 'gem') {
    // Draw Facial Features for Gem (Taiko Style) - now with static white lines
    drawTaikoFace(
      ctx,
      x,
      y,
      hitRadius,
      opacity,
      wasClicked,
      hitAnimationProgress
    );
  } else {
    // Draw inner circle for normal notes
    const innerRadius = hitRadius * INNER_RADIUS_MULTIPLIER;
    ctx.globalAlpha = opacity * INNER_CIRCLE_OPACITY;
    ctx.save();
    ctx.translate(x, y);
    if (!performanceMode) {
      ctx.fillStyle = getCachedGradient(
        ctx,
        innerRadius,
        adjustedColor,
        'inner'
      );
    } else {
      ctx.fillStyle = getCachedColor(
        adjustedColor,
        INNER_FALLBACK_BRIGHTNESS,
        0
      );
    }
    ctx.fill(getCachedPath(shapeType, innerRadius));
    ctx.restore();
  }

  // Draw text with optimized font handling
  if (baseOpacity > 0.15 && shapeType !== 'gem') {
    const baseFontSize = isMobile
      ? MOBILE_BASE_FONT_SIZE
      : DESKTOP_BASE_FONT_SIZE;
    const fontSize = Math.floor(baseFontSize * scale * cachedResponsiveScale);

    ctx.font = `bold ${fontSize}px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const textOpacity = Math.min(1, opacity * TEXT_OPACITY_MULTIPLIER);
    const discRadius = Math.max(0, fontSize * DISC_RADIUS_MULTIPLIER);

    // Adjust text Y position for custom shapes to match visual center
    const textYOffset = shapeType === 'heart' ? fontSize * 0.15 : 0;

    if (isNextInSequence) {
      ctx.globalAlpha = textOpacity * NEXT_SEQUENCE_DISC_OPACITY;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.beginPath();
      ctx.arc(x, y, discRadius, 0, PI2);
      ctx.fill();

      ctx.globalAlpha = textOpacity * NEXT_SEQUENCE_TEXT_OPACITY;
      ctx.fillStyle = '#000000';
      ctx.fillText(number.toString(), x, y + textYOffset);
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
      ctx.fillText(number.toString(), x, y + textYOffset);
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
