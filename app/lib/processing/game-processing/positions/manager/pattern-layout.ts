import { GenerationSettings } from '@/lib/types/game-canvas-types';

// Layout pattern constants
const BOUNDS = {
  MIN: 0.08,
  MAX: 0.92,
  CLAMP_MIN: 0.05,
  CLAMP_MAX: 0.95,
} as const;

const RADIUS = {
  BASE_MULTIPLIER: 1.15,
  LARGE_GROUP_MULTIPLIER: 1.4, // Used when totalNotes > 4
  MAX_BASE: 0.28,
  MAX_LARGE: 0.34,
  INNER_RATIO: 0.68, // Inner circle ratio for double-circle pattern
  SQUARE_RATIO: 0.85, // Square size relative to base radius
} as const;

const LINE_PATTERN = {
  SPACING_MULTIPLIER: 1.2,
} as const;

const OVERLAP = {
  MAX_PASSES: 6,
} as const;

const DOUBLE_CIRCLE = {
  INNER_COUNT_RATIO: 0.4, // Ratio of notes placed in inner circle
} as const;

function calculateAvailableRadius(centerX: number, centerY: number): number {
  return Math.max(
    0.06,
    Math.min(
      centerX - BOUNDS.MIN,
      BOUNDS.MAX - centerX,
      centerY - BOUNDS.MIN,
      BOUNDS.MAX - centerY
    )
  );
}

function getTargetSeparation(baseRadius: number, minDist: number): number {
  return Math.max(minDist * 1.05, Math.min(baseRadius * 0.95, minDist * 1.45));
}

/**
 * Generates positions for notes based on a geometric pattern.
 *
 * @param pattern - The pattern type ('circle', 'line', 'triangle', 'square', etc.)
 * @param centerX - X coordinate of the pattern center (0-1 normalized)
 * @param centerY - Y coordinate of the pattern center (0-1 normalized)
 * @param radius - Base radius for the pattern
 * @param totalNotes - Number of notes to position
 * @param rng - Random number generator function (returns 0-1)
 * @param minDist - Minimum distance between notes for overlap fixing
 * @returns Array of {x, y} positions, clamped to valid bounds
 */
export function generatePatternPositions(
  pattern: string,
  centerX: number,
  centerY: number,
  radius: number,
  totalNotes: number,
  rng: () => number,
  settings: GenerationSettings
): { x: number; y: number }[] {
  const positions: { x: number; y: number }[] = [];
  const minDist = Math.max(
    settings.minDist || 0.08,
    settings.minSpacing || 0.08
  );
  const flowStrength = settings.flowStrength ?? 0.15;
  const flowDamping = settings.flowDamping ?? 0.9;
  const angleMin = (settings.angleMinDegrees || 30) * (Math.PI / 180);
  const availableRadius = calculateAvailableRadius(centerX, centerY);
  const groupExpansion = 1 + Math.max(0, totalNotes - 2) * 0.12;

  // Calculate base radius, scaling up slightly for larger groups
  let baseRadius = Math.max(
    radius * RADIUS.BASE_MULTIPLIER * groupExpansion,
    minDist * (totalNotes <= 2 ? 0.85 : totalNotes <= 4 ? 1.3 : 1.7)
  );
  if (totalNotes > 4) {
    baseRadius = Math.max(
      baseRadius,
      radius * RADIUS.LARGE_GROUP_MULTIPLIER,
      minDist * 1.8
    );
  }
  baseRadius = Math.min(
    baseRadius,
    totalNotes > 4 ? RADIUS.MAX_LARGE : RADIUS.MAX_BASE,
    availableRadius * 0.9
  );

  const internalJitter = flowStrength * 0.05;

  switch (pattern) {
    case 'flow':
      let curX = centerX;
      let curY = centerY;
      let curAngle = rng() * Math.PI * 2;

      for (let i = 0; i < totalNotes; i++) {
        positions.push({ x: curX, y: curY });
        const stepDist =
          Math.max(baseRadius * 0.7, minDist * 1.05) * (0.9 + rng() * 0.25);
        curX += Math.cos(curAngle) * stepDist;
        curY += Math.sin(curAngle) * stepDist;

        const turn = (rng() - 0.5) * Math.PI * (1.5 - flowDamping);
        curAngle +=
          Math.abs(turn) < angleMin ? Math.sign(turn || 1) * angleMin : turn;
      }
      break;

    // Circular arrangement: notes evenly distributed around a circle
    case 'circle':
      const circleStartAngle = rng() * Math.PI * 2;
      for (let i = 0; i < totalNotes; i++) {
        const flowShift = (rng() - 0.5) * flowStrength * 0.3;
        const angle =
          (i / totalNotes) * Math.PI * 2 -
          Math.PI / 2 +
          circleStartAngle +
          flowShift;
        positions.push({
          x: centerX + Math.cos(angle) * baseRadius,
          y: centerY + Math.sin(angle) * baseRadius,
        });
      }
      break;

    // Linear arrangement: notes in a straight line at random angle
    case 'line':
      const lineAngle = rng() * Math.PI * 2;
      const dx = Math.cos(lineAngle);
      const dy = Math.sin(lineAngle);
      const maxSpacing =
        totalNotes > 1
          ? (availableRadius * 1.8) / (totalNotes - 1)
          : baseRadius;
      const spacing = Math.min(
        Math.max(minDist * LINE_PATTERN.SPACING_MULTIPLIER, baseRadius * 0.8) *
          (1 + (rng() - 0.5) * flowStrength * 0.2),
        maxSpacing
      );
      const totalLength = (totalNotes - 1) * spacing;
      const halfLength = totalLength / 2;

      const startX = centerX - dx * halfLength;
      const startY = centerY - dy * halfLength;

      for (let i = 0; i < totalNotes; i++) {
        const x = startX + i * spacing * dx;
        const y = startY + i * spacing * dy;
        const jitter = (rng() - 0.5) * flowStrength * 0.08;
        positions.push({
          x: x + dy * jitter,
          y: y - dx * jitter,
        });
      }
      break;

    // Equilateral triangle: 3 points at 120° intervals
    case 'triangle':
      const triRotation = rng() * Math.PI * 2;
      for (let i = 0; i < 3; i++) {
        const angle = triRotation + (i * Math.PI * 2) / 3;
        positions.push({
          x: centerX + Math.cos(angle) * baseRadius,
          y: centerY + Math.sin(angle) * baseRadius,
        });
      }
      break;

    // Square or diamond: 4 points, randomly oriented
    case 'square':
      const sqSize = baseRadius * RADIUS.SQUARE_RATIO;
      const sqRotation = rng() * Math.PI * 2;
      for (let i = 0; i < 4; i++) {
        const angle = sqRotation + (i * Math.PI) / 2 + Math.PI / 4;
        positions.push({
          x: centerX + Math.cos(angle) * sqSize * 1.414,
          y: centerY + Math.sin(angle) * sqSize * 1.414,
        });
      }
      break;

    case 'pentagon':
    case 'hexagon':
    case 'heptagon':
    case 'octagon':
      const sides =
        pattern === 'pentagon'
          ? 5
          : pattern === 'hexagon'
            ? 6
            : pattern === 'heptagon'
              ? 7
              : 8;
      const polyStart = rng() * Math.PI * 2;
      for (let i = 0; i < sides; i++) {
        const angle = (i / sides) * Math.PI * 2 - Math.PI / 2 + polyStart;
        positions.push({
          x: centerX + Math.cos(angle) * baseRadius,
          y: centerY + Math.sin(angle) * baseRadius,
        });
      }
      break;

    // Double circle: inner and outer rings of notes
    case 'double-circle':
      const innerRadius = baseRadius * RADIUS.INNER_RATIO;
      const outerRadius = baseRadius;
      const innerCount = Math.floor(
        totalNotes * DOUBLE_CIRCLE.INNER_COUNT_RATIO
      );
      const outerCount = totalNotes - innerCount;
      const doubleStart = rng() * Math.PI * 2;

      for (let i = 0; i < innerCount; i++) {
        const angle = (i / innerCount) * Math.PI * 2 + doubleStart;
        positions.push({
          x: centerX + Math.cos(angle) * innerRadius,
          y: centerY + Math.sin(angle) * innerRadius,
        });
      }

      for (let i = 0; i < outerCount; i++) {
        const angle =
          (i / outerCount) * Math.PI * 2 + doubleStart + Math.PI / outerCount;
        positions.push({
          x: centerX + Math.cos(angle) * outerRadius,
          y: centerY + Math.sin(angle) * outerRadius,
        });
      }
      break;

    // Fallback: single note at center
    default:
      positions.push({ x: centerX, y: centerY });
  }

  if (positions.length > 1) {
    fixOverlaps(positions, getTargetSeparation(baseRadius, minDist), rng);
  }

  // Jitter and Clamp
  return positions.map(pos => {
    let x = isFinite(pos.x) ? pos.x : 0.5;
    let y = isFinite(pos.y) ? pos.y : 0.5;

    if (flowStrength > 0) {
      x += (rng() - 0.5) * internalJitter;
      y += (rng() - 0.5) * internalJitter;
    }

    return {
      x: Math.max(BOUNDS.MIN, Math.min(BOUNDS.MAX, x)),
      y: Math.max(BOUNDS.MIN, Math.min(BOUNDS.MAX, y)),
    };
  });
}

/**
 * Fixes overlapping positions by pushing notes apart.
 * Uses iterative collision resolution to ensure minimum distance between notes.
 *
 * @param positions - Array of positions to modify in-place
 * @param minDistance - Minimum allowed distance between notes
 */
function fixOverlaps(
  positions: { x: number; y: number }[],
  minDistance: number,
  rng: () => number
): void {
  for (let pass = 0; pass < OVERLAP.MAX_PASSES; pass++) {
    let moved = false;

    for (let i = 0; i < positions.length; i++) {
      if (!isFinite(positions[i].x) || !isFinite(positions[i].y)) {
        positions[i].x = 0.5;
        positions[i].y = 0.5;
        continue;
      }

      for (let j = i + 1; j < positions.length; j++) {
        if (!isFinite(positions[j].x) || !isFinite(positions[j].y)) {
          positions[j].x = 0.5;
          positions[j].y = 0.5;
          continue;
        }

        let dx = positions[i].x - positions[j].x;
        let dy = positions[i].y - positions[j].y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        if (distance === 0) {
          const angle = rng() * Math.PI * 2;
          dx = Math.cos(angle) * 0.001;
          dy = Math.sin(angle) * 0.001;
          distance = Math.sqrt(dx * dx + dy * dy);
        }

        if (distance < minDistance) {
          const pushDistance = (minDistance - distance) / 2;
          const pushX = (dx / distance) * pushDistance;
          const pushY = (dy / distance) * pushDistance;

          positions[i].x += pushX;
          positions[i].y += pushY;
          positions[j].x -= pushX;
          positions[j].y -= pushY;
          moved = true;

          positions[i].x = Math.max(
            BOUNDS.CLAMP_MIN,
            Math.min(BOUNDS.CLAMP_MAX, positions[i].x)
          );
          positions[i].y = Math.max(
            BOUNDS.CLAMP_MIN,
            Math.min(BOUNDS.CLAMP_MAX, positions[i].y)
          );
          positions[j].x = Math.max(
            BOUNDS.CLAMP_MIN,
            Math.min(BOUNDS.CLAMP_MAX, positions[j].x)
          );
          positions[j].y = Math.max(
            BOUNDS.CLAMP_MIN,
            Math.min(BOUNDS.CLAMP_MAX, positions[j].y)
          );
        }
      }
    }

    if (!moved) {
      break;
    }
  }
}
