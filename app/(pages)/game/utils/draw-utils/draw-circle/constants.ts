// Core visual balance
export const DESATURATION_NON_FOCUS = 0.6;
export const BRIGHTNESS_REDUCTION_NON_FOCUS = -50;
export const FADE_OUT_MISS_DURATION = 350;
export const FADE_OUT_HIT_DURATION = 180;

// Responsive scaling
export const MIN_RESPONSIVE_SCALE = 0.7;
export const MAX_RESPONSIVE_SCALE = 1.0;
export const MOBILE_CANVAS_DIVISOR = 450; // Increased from 350 for smaller mobile notes
export const DESKTOP_CANVAS_DIVISOR = 700;

// Animation - Opacity & Scale
export const MOBILE_MIN_OPACITY = 0.55;
export const MOBILE_SCALE_BASE = 0.8;
export const MOBILE_SCALE_MULTIPLIER = 0.2;

export const DESKTOP_MIN_OPACITY = 0.6;
export const DESKTOP_OPACITY_MULTIPLIER = 0.4;
export const DESKTOP_SCALE_BASE = 0.7;
export const DESKTOP_SCALE_MULTIPLIER = 0.3;

export const HIT_SCALE_EXPANSION = 0.25;
export const MISS_OPACITY_REDUCTION = 0.45;
export const MISS_SCALE_FACTOR = 0.88;
export const FADE_PROGRESS_SCALE_FACTOR = 0.015;

// Group Focus
export const GROUP_FOCUS_MULTIPLIER_ACTIVE = 1.0;
export const GROUP_FOCUS_MULTIPLIER_INACTIVE = 0.95;

// Pulse effect
export const PULSE_FREQUENCY = 0.006;
export const PULSE_SCALE_MULTIPLIER = 0.03;

// Base sizes
export const MIN_BASE_RADIUS = 28;
export const MAX_BASE_RADIUS = 56;
export const MOBILE_BASE_RADIUS = 30;
export const DESKTOP_BASE_RADIUS = 44;

export const HIT_RADIUS_BOOST = 1.1;

// Approach Circle
export const APPROACH_SCALE_BASE = 2.8;
export const APPROACH_SCALE_REDUCTION = 1.8;
export const APPROACH_CIRCLE_TIME_THRESHOLD = 1.0;
export const APPROACH_CIRCLE_SCALE_THRESHOLD = 0.95;
export const APPROACH_CIRCLE_NEXT_OPACITY = 0.88;
export const APPROACH_CIRCLE_NORMAL_OPACITY = 0.65;
export const MOBILE_APPROACH_LINE_WIDTH = 3.5;
export const DESKTOP_APPROACH_LINE_WIDTH = 4.5;
export const MOBILE_NORMAL_LINE_WIDTH = 2.5;
export const DESKTOP_NORMAL_LINE_WIDTH = 3;
export const APPROACH_SHADOW_BLUR = 14;

// Cache performance
export const MIN_GRADIENT_RADIUS = 1;

// Gradients
export const GRADIENT_OFFSET_MULTIPLIER = 0.3;
export const GRADIENT_RADIUS_MULTIPLIER = 1.1;
export const GRADIENT_BRIGHTNESS_VALUES = [110, 50, -35];
export const GRADIENT_STOP_POSITIONS = [0, 0.3, 0.7, 1];

// Borders
export const NEXT_SEQUENCE_BORDER_WIDTH = 3;
export const NORMAL_BORDER_WIDTH = 2;
export const BORDER_BRIGHTNESS_ADJUSTMENT = 90;
export const BORDER_SHADOW_BLUR = 6;

// Inner Circle
export const INNER_RADIUS_MULTIPLIER = 0.58;
export const INNER_CIRCLE_OPACITY = 0.88;
export const INNER_GRADIENT_BRIGHTNESS_VALUES = [160, 90, 35];
export const INNER_GRADIENT_STOP_POSITIONS = [0, 0.5, 1];
export const INNER_FALLBACK_BRIGHTNESS = 45;

// Math & Utility
export const PI2 = Math.PI * 2;

// Text & UI
export const MOBILE_BASE_FONT_SIZE = 16;
export const DESKTOP_BASE_FONT_SIZE = 22;
export const FONT_FAMILY = 'system-ui, -apple-system, Arial, sans-serif';
export const TEXT_OPACITY_MULTIPLIER = 1.5;
export const DISC_RADIUS_MULTIPLIER = 0.65;

export const NEXT_SEQUENCE_DISC_OPACITY = 0.8;
export const NEXT_SEQUENCE_TEXT_OPACITY = 1.0;

export const FOCUS_GROUP_DISC_OPACITY = 0.5;
export const NON_FOCUS_GROUP_DISC_OPACITY = 0.25;
export const FOCUS_GROUP_TEXT_OPACITY = 0.7;
export const NON_FOCUS_GROUP_TEXT_OPACITY = 0.4;
export const TEXT_DISC_BACKGROUND_OPACITY = 0.7;

// Taiko Badge UI
export const BADGE_SIZE_MULTIPLIER = 0.45;
export const BADGE_OFFSET_MULTIPLIER = 0.75;
export const BADGE_FONT_SCALE = 0.65;
export const BADGE_BG_COLOR = 'rgba(0, 0, 0, 0.65)';
export const BADGE_TEXT_COLOR = '#FFFFFF';
export const BADGE_BORDER_COLOR = 'rgba(255, 255, 255, 0.4)';

// Infrastructure
export const CACHE_CLEANUP_INTERVAL = 10000;

// Note sizes by type
export const NOTE_TYPE_SIZE: Record<
  'bass' | 'mid' | 'treble' | 'full',
  number
> = {
  bass: 0.88,
  mid: 0.6,
  treble: 0.35,
  full: 0.6,
};
