/**
 * Shared Framer Motion variants for Songs tabs.
 * Use these to keep animations consistent and avoid duplication.
 */

export function containerVariants(shouldReduceMotion?: boolean) {
  return {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.05,
        delayChildren: shouldReduceMotion ? 0 : 0.1,
      },
    },
  };
}

export function itemVariants(shouldReduceMotion?: boolean) {
  return {
    hidden: {
      opacity: shouldReduceMotion ? 1 : 0,
      y: shouldReduceMotion ? 0 : 20,
      scale: shouldReduceMotion ? 1 : 0.95,
    },
    show: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: shouldReduceMotion
        ? {}
        : {
            type: 'spring' as const,
            stiffness: 300,
            damping: 25,
          },
    },
  };
}

export const hoverVariants = {
  hover: {
    y: -4,
    scale: 1.02,
    transition: {
      type: 'spring' as const,
      stiffness: 300,
      damping: 25,
      mass: 0.8,
    },
  },
  tap: {
    scale: 0.98,
    transition: {
      type: 'spring' as const,
      stiffness: 400,
      damping: 20,
    },
  },
};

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
      duration: 0.6,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
  exit: {
    opacity: 0,
    scale: 1.05,
    filter: 'blur(10px)',
    transition: {
      duration: 0.4,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
};
