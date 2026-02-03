/**
 * Shared Framer Motion variants for Songs tabs.
 * Use these to keep animations consistent and avoid duplication.
 */

// ============================================================================
// ANIMATION CONSTANTS
// ============================================================================

const SPRING_CONFIG = {
  default: { type: 'spring' as const, stiffness: 300, damping: 25 },
  snappy: { type: 'spring' as const, stiffness: 400, damping: 20 },
  soft: { type: 'spring' as const, stiffness: 300, damping: 25, mass: 0.8 },
} as const;

const EASING = {
  smooth: [0.25, 0.46, 0.45, 0.94],
} as const;

const DURATION = {
  fast: 0.4,
  normal: 0.6,
} as const;

// ============================================================================
// CONTAINER VARIANTS
// ============================================================================

export function containerVariants(shouldReduceMotion?: boolean) {
  const noMotion = Boolean(shouldReduceMotion);

  return {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: noMotion ? 0 : 0.05,
        delayChildren: noMotion ? 0 : 0.1,
      },
    },
  };
}

// ============================================================================
// ITEM VARIANTS
// ============================================================================

export function itemVariants(shouldReduceMotion?: boolean) {
  const noMotion = Boolean(shouldReduceMotion);

  return {
    hidden: {
      opacity: noMotion ? 1 : 0,
      y: noMotion ? 0 : 20,
      scale: noMotion ? 1 : 0.95,
    },
    show: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: noMotion ? {} : SPRING_CONFIG.default,
    },
  };
}

// ============================================================================
// INTERACTION VARIANTS
// ============================================================================

export const hoverVariants = {
  hover: {
    y: -4,
    scale: 1.02,
    transition: SPRING_CONFIG.soft,
  },
  tap: {
    scale: 0.98,
    transition: SPRING_CONFIG.snappy,
  },
};

// ============================================================================
// BACKDROP VARIANTS
// ============================================================================

export const backdropVariants = {
  hidden: {
    opacity: 0,
    scale: 1.05,
    filter: 'blur(10px)',
  },
  visible: {
    opacity: 1,
    scale: 1,
    filter: 'blur(20px)',
    transition: {
      duration: DURATION.normal,
      ease: EASING.smooth,
    },
  },
  exit: {
    opacity: 0,
    scale: 1.05,
    filter: 'blur(10px)',
    transition: {
      duration: DURATION.fast,
      ease: EASING.smooth,
    },
  },
};
