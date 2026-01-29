/**
 * Design System Constants
 *
 * This file contains all the design tokens for spacing, typography,
 * responsive breakpoints, and touch targets used throughout the application.
 * These constants ensure consistency across all components and pages.
 */

// Spacing Scale - Based on 4px base unit for consistent spacing
export const SPACING = {
  // Base spacing units
  xs: '4px', // --space-1: Extra small spacing
  sm: '8px', // --space-2: Small spacing
  md: '12px', // --space-3: Medium-small spacing
  lg: '16px', // --space-4: Medium spacing
  xl: '20px', // --space-5: Medium-large spacing
  '2xl': '24px', // --space-6: Large spacing
  '3xl': '32px', // --space-8: Extra large spacing
  '4xl': '40px', // --space-10: XXL spacing
  '5xl': '48px', // --space-12: XXXL spacing
  '6xl': '64px', // --space-16: Massive spacing
} as const;

// Typography Scale - Optimized for readability across devices
export const TYPOGRAPHY = {
  fontSize: {
    xs: '12px', // Small text, captions
    sm: '14px', // Body text, secondary content
    base: '16px', // Default text size
    lg: '18px', // Large text, emphasis
    xl: '20px', // Extra large text
    '2xl': '24px', // Heading text
    '3xl': '30px', // Large headings
    '4xl': '36px', // Display text
  },
  lineHeight: {
    tight: '1.25', // Tight line height for headings
    normal: '1.5', // Normal line height for body text
    relaxed: '1.625', // Relaxed line height for readability
    loose: '2', // Loose line height for large text
  },
  fontWeight: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
} as const;

// Touch Targets - Ensuring accessibility and mobile usability
export const TOUCH_TARGETS = {
  // Minimum touch target sizes for accessibility
  minSize: '44px', // Minimum recommended touch target
  small: '40px', // Small button height
  medium: '48px', // Medium button height (recommended)
  large: '56px', // Large button height
  extraLarge: '64px', // Extra large button height
} as const;

// Responsive Breakpoints - Mobile-first approach
export const BREAKPOINTS = {
  sm: '640px', // Small devices (large phones)
  md: '768px', // Medium devices (tablets)
  lg: '1024px', // Large devices (laptops)
  xl: '1280px', // Extra large devices (desktops)
  '2xl': '1536px', // 2X large devices (large desktops)
} as const;

// Grid System - Responsive grid configurations
export const GRID = {
  columns: {
    mobile: 1, // Single column on mobile
    tablet: 2, // Two columns on tablet
    desktop: 3, // Three columns on desktop
    wide: 4, // Four columns on wide screens
  },
  gaps: {
    sm: SPACING.sm, // Small gap between grid items
    md: SPACING.lg, // Medium gap between grid items
    lg: SPACING['2xl'], // Large gap between grid items
  },
} as const;

// Component Spacing - Common spacing patterns for components
export const COMPONENT_SPACING = {
  // Card spacing
  card: {
    padding: SPACING.lg, // Internal card padding
    margin: SPACING.md, // Margin between cards
    gap: SPACING.sm, // Gap between card elements
  },
  // Button spacing
  button: {
    paddingX: SPACING.lg, // Horizontal button padding
    paddingY: SPACING.sm, // Vertical button padding
    gap: SPACING.sm, // Gap between button elements
  },
  // Form spacing
  form: {
    fieldGap: SPACING.lg, // Gap between form fields
    labelGap: SPACING.xs, // Gap between label and input
    sectionGap: SPACING['2xl'], // Gap between form sections
  },
  // Navigation spacing
  nav: {
    itemGap: SPACING.sm, // Gap between nav items
    padding: SPACING.md, // Navigation padding
    height: TOUCH_TARGETS.medium, // Navigation item height
  },
  // Page layout spacing
  page: {
    containerPadding: SPACING.lg, // Page container padding
    sectionGap: SPACING['3xl'], // Gap between page sections
    contentMaxWidth: '1200px', // Maximum content width
  },
  // Songs tab layout: background, header padding, and scroll area live in
  // app/(pages)/songs/tabs/shared/TabLayout.tsx for single-place theming.
} as const;

// Animation and Transition Values
export const ANIMATIONS = {
  duration: {
    fast: '150ms',
    normal: '300ms',
    slow: '500ms',
  },
  easing: {
    easeOut: 'cubic-bezier(0.19, 1, 0.22, 1)',
    easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
} as const;

// Z-Index Scale - Consistent layering
export const Z_INDEX = {
  dropdown: 1000,
  sticky: 1020,
  fixed: 1030,
  modalBackdrop: 1040,
  modal: 1050,
  popover: 1060,
  tooltip: 1070,
  toast: 1080,
} as const;

// Export all constants as a single object for convenience
export const DESIGN_SYSTEM = {
  SPACING,
  TYPOGRAPHY,
  TOUCH_TARGETS,
  BREAKPOINTS,
  GRID,
  COMPONENT_SPACING,
  ANIMATIONS,
  Z_INDEX,
} as const;

// Type definitions for TypeScript support
export type SpacingKey = keyof typeof SPACING;
export type TypographySize = keyof typeof TYPOGRAPHY.fontSize;
export type TouchTargetSize = keyof typeof TOUCH_TARGETS;
export type BreakpointKey = keyof typeof BREAKPOINTS;
