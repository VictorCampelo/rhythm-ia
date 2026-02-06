import type { ClickablePoint } from '../../../../../lib/types/game-canvas-types';
import { ShapeType } from '../../../../../lib/types/game-shape';
import { getCachedColor } from './cache';
import * as Constants from './constants';
import { DrawParams, DrawState } from './types';

/**
 * Pure logic engine to calculate the visual state of a note.
 * This handles all animation timing, scaling, and color adjustments.
 */
export function calculateDrawState(
  point: ClickablePoint,
  params: DrawParams,
  displayWidth: number,
  displayHeight: number,
  responsiveScale: number
): DrawState | null {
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

  const {
    currentTime,
    appearTime,
    hitWindow,
    nextGroupId,
    isMobile,
    performanceMode,
    theme,
    shapeTheme,
    isEditing,
    isSpecialModeActive,
  } = params;

  // 1. Core Visibility Check
  if (
    !isEditing &&
    wasClicked &&
    clickTime &&
    currentTime - clickTime > Constants.FADE_OUT_HIT_DURATION
  ) {
    return null;
  }

  const belongsToNextGroup = groupId === nextGroupId;
  const timeDiff = time - currentTime;
  const exceededAppearWindow = timeDiff > appearTime && !belongsToNextGroup;
  const exceededFadeWindow =
    timeDiff < -(hitWindow + Constants.FADE_OUT_MISS_DURATION);

  if (
    !isEditing &&
    !wasClicked &&
    (exceededAppearWindow || exceededFadeWindow)
  ) {
    return null;
  }

  // 2. Base Transforms
  const x = point.x * displayWidth;
  const y = point.y * displayHeight;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;

  // 3. Style & Shape Logic
  const shapeIndex = groupNumber % 3;
  const defaultColors = {
    circle: '#ef4444',
    triangle: '#3b82f6',
    hexagon: '#10b981',
  };
  const colors = theme?.colors || defaultColors;
  const shapeColors = [colors.circle, colors.triangle, colors.hexagon];
  let themeColor = shapeColors[shapeIndex] || color;

  // FIX: Only force Gold color if the visual theme supports Gems/Taiko
  const isTaikoOrGemTheme = shapeTheme?.id === 'GEMS';
  if (isGem && isTaikoOrGemTheme && !isSpecialModeActive) {
    themeColor = '#FFD700'; // Gold trigger
  }

  let shapeType: ShapeType = 'circle';
  // FIX: Only force 'gem' shape if it is explicitly a Gem point AND we are in the Gem theme.
  // This prevents standard themes (like "Common Original") from showing Taiko visuals.
  if (isGem && isTaikoOrGemTheme && !isEditing) {
    shapeType = 'gem'; // Taiko visuals
  } else {
    const shapeTypes: ShapeType[] = shapeTheme?.shapes
      ? [
          shapeTheme.shapes.circle,
          shapeTheme.shapes.triangle,
          shapeTheme.shapes.hexagon,
        ]
      : ['circle', 'diamond', 'hexagon'];
    shapeType = shapeTypes[shapeIndex];
  }

  // 4. Color Adjustment
  let adjustedColor = themeColor;
  if (!belongsToNextGroup) {
    adjustedColor = getCachedColor(
      themeColor,
      Constants.BRIGHTNESS_REDUCTION_NON_FOCUS,
      Constants.DESATURATION_NON_FOCUS
    );
  }

  // 5. Animation Engine (Opacity, Scale, Approach)
  let opacity = 1;
  let scale = 1;
  let approachScale = 1;
  let pulse = 0;
  let hitAnimationProgress = -1;

  if (!isEditing) {
    if (wasClicked) {
      if (clickTime) {
        // Successful Hit Animation
        const timeSinceBeat = currentTime - clickTime;
        if (timeSinceBeat < Constants.FADE_OUT_HIT_DURATION) {
          hitAnimationProgress =
            timeSinceBeat / Constants.FADE_OUT_HIT_DURATION;
          const easedProgress = 1 - Math.pow(1 - hitAnimationProgress, 3);
          opacity = Math.max(0, 1 - easedProgress);
          scale = 1 + easedProgress * Constants.HIT_SCALE_EXPANSION;
          approachScale = 1;
        } else {
          return null;
        }
      } else {
        // Missed (but clicked late/missed window)
        const timeAfterHitWindow = Math.abs(timeDiff) - hitWindow;
        if (timeAfterHitWindow > 0) {
          const fadeProgress =
            timeAfterHitWindow / Constants.FADE_OUT_MISS_DURATION;
          opacity = Constants.MISS_OPACITY_REDUCTION * (1 - fadeProgress);
          scale = Constants.MISS_SCALE_FACTOR;
          approachScale = 1;
        } else {
          const fadeProgress = Math.abs(timeDiff) / hitWindow;
          opacity = 1 - fadeProgress * Constants.MISS_OPACITY_REDUCTION;
          scale = 1 + fadeProgress * Constants.FADE_PROGRESS_SCALE_FACTOR;
        }
      }
    } else if (timeDiff <= 0) {
      // Natural Miss (timed out)
      const fadeProgress = Math.abs(timeDiff) / hitWindow;
      opacity = Math.max(
        0,
        1 - fadeProgress * Constants.MISS_OPACITY_REDUCTION
      );
      scale = 1 + fadeProgress * Constants.FADE_PROGRESS_SCALE_FACTOR;
    } else if (timeDiff > 0) {
      // Approaching
      const progress = 1 - timeDiff / appearTime;
      if (isMobile) {
        opacity = Math.max(Constants.MOBILE_MIN_OPACITY, progress);
        scale =
          Constants.MOBILE_SCALE_BASE +
          progress * Constants.MOBILE_SCALE_MULTIPLIER;
      } else {
        opacity =
          Constants.DESKTOP_MIN_OPACITY +
          progress * Constants.DESKTOP_OPACITY_MULTIPLIER;
        scale =
          Constants.DESKTOP_SCALE_BASE +
          progress * Constants.DESKTOP_SCALE_MULTIPLIER;
      }
      approachScale =
        Constants.APPROACH_SCALE_BASE -
        progress * Constants.APPROACH_SCALE_REDUCTION;
    }
  }

  if (opacity <= 0.01) return null;

  // 6. Focus & Pulse Logic
  const groupFocusMultiplier =
    belongsToNextGroup || isNextInSequence
      ? Constants.GROUP_FOCUS_MULTIPLIER_ACTIVE
      : Constants.GROUP_FOCUS_MULTIPLIER_INACTIVE;
  opacity *= groupFocusMultiplier;

  if (!isEditing && timeDiff > 0 && !performanceMode) {
    const timeToHit = time - currentTime;
    if (timeToHit <= 300 && timeToHit >= -150) {
      const beatProximity = Math.max(0, 1 - Math.abs(timeToHit) / 300);
      const enhancedPulseFreq =
        Constants.PULSE_FREQUENCY * (1 + beatProximity * 1.5);
      pulse = (Math.sin(currentTime * enhancedPulseFreq) + 1) * 0.5;
      const pulseIntensity =
        Constants.PULSE_SCALE_MULTIPLIER *
        (1 + beatProximity * 0.6) *
        (isNextInSequence ? 1 : 0.7);
      scale *= 1 + pulse * pulseIntensity;
    } else {
      pulse = (Math.sin(currentTime * Constants.PULSE_FREQUENCY) + 1) * 0.5;
      const pulseScale =
        Constants.PULSE_SCALE_MULTIPLIER * (isNextInSequence ? 1 : 0.7);
      scale *= 1 + pulse * pulseScale;
    }
  }

  // 7. Final Radius Calculations
  const baseRadius = getBaseRadiusForPoint(point, isMobile, responsiveScale);
  const hitRadius = Math.max(1, baseRadius * scale);
  const approachRadius = hitRadius * approachScale;

  return {
    x,
    y,
    opacity,
    scale,
    approachScale,
    pulse,
    hitRadius,
    approachRadius,
    shapeType,
    adjustedColor,
    themeColor,
    belongsToNextGroup,
    isNextInSequence,
    isInactiveGroup: !belongsToNextGroup && !isNextInSequence,
    wasClicked: !!wasClicked,
    hitAnimationProgress,
    number: number ?? 0,
    groupNumber,
    isMobile,
    performanceMode,
    responsiveScale,
    isEditing: !!isEditing,
  };
}

/**
 * Base radius based on note type and intensity.
 */
export function getBaseRadiusForPoint(
  point: ClickablePoint,
  _isMobile: boolean,
  responsiveScale: number
): number {
  const noteType = point.noteType as keyof typeof Constants.NOTE_TYPE_SIZE;
  const noteFactor = Constants.NOTE_TYPE_SIZE[noteType] ?? 0.6;
  const raw =
    point.intensity ??
    0.25 + 0.7 * (((point.groupNumber * 11 + (point.number ?? 0)) % 101) / 100);
  const intensity = Math.max(0, raw);
  const sizeFactor = Math.max(0, noteFactor + (intensity - 1.0) * 0.8);
  const baseFromSize =
    Constants.MIN_BASE_RADIUS +
    (Constants.MAX_BASE_RADIUS - Constants.MIN_BASE_RADIUS) * sizeFactor;
  return Math.max(Constants.MIN_BASE_RADIUS, baseFromSize * responsiveScale);
}
