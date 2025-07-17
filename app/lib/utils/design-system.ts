/**
 * Design System Utilities
 * 
 * Helper functions and utilities for working with the design system constants.
 * These utilities make it easier to apply consistent spacing, typography, and
 * responsive behavior throughout the application.
 */

import { DESIGN_SYSTEM, type SpacingKey, type TypographySize, type TouchTargetSize, type BreakpointKey } from '@/constants/design-system';

/**
 * Get spacing value by key
 */
export function getSpacing(key: SpacingKey): string {
  return DESIGN_SYSTEM.SPACING[key];
}

/**
 * Get typography size by key
 */
export function getTypographySize(key: TypographySize): string {
  return DESIGN_SYSTEM.TYPOGRAPHY.fontSize[key];
}

/**
 * Get touch target size by key
 */
export function getTouchTargetSize(key: TouchTargetSize): string {
  return DESIGN_SYSTEM.TOUCH_TARGETS[key];
}

/**
 * Get breakpoint value by key
 */
export function getBreakpoint(key: BreakpointKey): string {
  return DESIGN_SYSTEM.BREAKPOINTS[key];
}

/**
 * Generate responsive spacing classes
 */
export function responsiveSpacing(
  mobile: SpacingKey,
  tablet?: SpacingKey,
  desktop?: SpacingKey
): string {
  let classes = `p-[${getSpacing(mobile)}]`;
  
  if (tablet) {
    classes += ` md:p-[${getSpacing(tablet)}]`;
  }
  
  if (desktop) {
    classes += ` lg:p-[${getSpacing(desktop)}]`;
  }
  
  return classes;
}

/**
 * Generate responsive gap classes
 */
export function responsiveGap(
  mobile: SpacingKey,
  tablet?: SpacingKey,
  desktop?: SpacingKey
): string {
  let classes = `gap-[${getSpacing(mobile)}]`;
  
  if (tablet) {
    classes += ` md:gap-[${getSpacing(tablet)}]`;
  }
  
  if (desktop) {
    classes += ` lg:gap-[${getSpacing(desktop)}]`;
  }
  
  return classes;
}

/**
 * Generate responsive typography classes
 */
export function responsiveTypography(
  mobile: TypographySize,
  tablet?: TypographySize,
  desktop?: TypographySize
): string {
  let classes = `text-[${getTypographySize(mobile)}]`;
  
  if (tablet) {
    classes += ` md:text-[${getTypographySize(tablet)}]`;
  }
  
  if (desktop) {
    classes += ` lg:text-[${getTypographySize(desktop)}]`;
  }
  
  return classes;
}

/**
 * Generate touch-friendly button classes
 */
export function touchFriendlyButton(size: TouchTargetSize = 'medium'): string {
  const height = getTouchTargetSize(size);
  const padding = getSpacing('lg');
  
  return `h-[${height}] px-[${padding}] min-h-[${DESIGN_SYSTEM.TOUCH_TARGETS.minSize}] touch-manipulation`;
}

/**
 * Generate card spacing classes
 */
export function cardSpacing(): string {
  return `p-[${DESIGN_SYSTEM.COMPONENT_SPACING.card.padding}] m-[${DESIGN_SYSTEM.COMPONENT_SPACING.card.margin}] space-y-[${DESIGN_SYSTEM.COMPONENT_SPACING.card.gap}]`;
}

/**
 * Generate form field spacing classes
 */
export function formFieldSpacing(): string {
  return `space-y-[${DESIGN_SYSTEM.COMPONENT_SPACING.form.fieldGap}]`;
}

/**
 * Generate navigation spacing classes
 */
export function navigationSpacing(): string {
  return `h-[${DESIGN_SYSTEM.COMPONENT_SPACING.nav.height}] px-[${DESIGN_SYSTEM.COMPONENT_SPACING.nav.padding}] gap-[${DESIGN_SYSTEM.COMPONENT_SPACING.nav.itemGap}]`;
}

/**
 * Generate page container classes
 */
export function pageContainer(): string {
  return `max-w-[${DESIGN_SYSTEM.COMPONENT_SPACING.page.contentMaxWidth}] mx-auto px-[${DESIGN_SYSTEM.COMPONENT_SPACING.page.containerPadding}]`;
}

/**
 * Generate section spacing classes
 */
export function sectionSpacing(): string {
  return `space-y-[${DESIGN_SYSTEM.COMPONENT_SPACING.page.sectionGap}]`;
}

/**
 * Generate grid layout classes with responsive columns
 */
export function responsiveGrid(): string {
  return `grid grid-cols-${DESIGN_SYSTEM.GRID.columns.mobile} md:grid-cols-${DESIGN_SYSTEM.GRID.columns.tablet} lg:grid-cols-${DESIGN_SYSTEM.GRID.columns.desktop} xl:grid-cols-${DESIGN_SYSTEM.GRID.columns.wide}`;
}

/**
 * Generate animation classes with design system timing
 */
export function smoothTransition(duration: 'fast' | 'normal' | 'slow' = 'normal'): string {
  const durationValue = DESIGN_SYSTEM.ANIMATIONS.duration[duration];
  const easing = DESIGN_SYSTEM.ANIMATIONS.easing.easeOut;
  
  return `transition-all duration-[${durationValue}] ease-[${easing}]`;
}

/**
 * Media query helpers for JavaScript
 */
export const mediaQueries = {
  sm: `(min-width: ${DESIGN_SYSTEM.BREAKPOINTS.sm})`,
  md: `(min-width: ${DESIGN_SYSTEM.BREAKPOINTS.md})`,
  lg: `(min-width: ${DESIGN_SYSTEM.BREAKPOINTS.lg})`,
  xl: `(min-width: ${DESIGN_SYSTEM.BREAKPOINTS.xl})`,
  '2xl': `(min-width: ${DESIGN_SYSTEM.BREAKPOINTS['2xl']})`,
} as const;

/**
 * Check if current screen matches breakpoint (for client-side usage)
 */
export function matchesBreakpoint(breakpoint: BreakpointKey): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia(mediaQueries[breakpoint]).matches;
}

/**
 * CSS-in-JS style objects using design tokens
 */
export const styleObjects = {
  card: {
    padding: DESIGN_SYSTEM.COMPONENT_SPACING.card.padding,
    margin: DESIGN_SYSTEM.COMPONENT_SPACING.card.margin,
    gap: DESIGN_SYSTEM.COMPONENT_SPACING.card.gap,
  },
  button: {
    paddingX: DESIGN_SYSTEM.COMPONENT_SPACING.button.paddingX,
    paddingY: DESIGN_SYSTEM.COMPONENT_SPACING.button.paddingY,
    minHeight: DESIGN_SYSTEM.TOUCH_TARGETS.minSize,
  },
  navigation: {
    height: DESIGN_SYSTEM.COMPONENT_SPACING.nav.height,
    padding: DESIGN_SYSTEM.COMPONENT_SPACING.nav.padding,
    gap: DESIGN_SYSTEM.COMPONENT_SPACING.nav.itemGap,
  },
  page: {
    containerPadding: DESIGN_SYSTEM.COMPONENT_SPACING.page.containerPadding,
    maxWidth: DESIGN_SYSTEM.COMPONENT_SPACING.page.contentMaxWidth,
    sectionGap: DESIGN_SYSTEM.COMPONENT_SPACING.page.sectionGap,
  },
} as const;