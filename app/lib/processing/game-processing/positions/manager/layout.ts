// Layout pattern constants
const BOUNDS = {
  MIN: 0.08,
  MAX: 0.92,
  CLAMP_MIN: 0.05,
  CLAMP_MAX: 0.95,
} as const;

const RADIUS = {
  BASE_MULTIPLIER: 1.0,
  LARGE_GROUP_MULTIPLIER: 1.2, // Used when totalNotes > 4
  MAX_BASE: 0.22,
  MAX_LARGE: 0.25,
  INNER_RATIO: 0.6, // Inner circle ratio for double-circle pattern
  SQUARE_RATIO: 0.85, // Square size relative to base radius
} as const;

const LINE_PATTERN = {
  SPACING: 0.35, // Distance between notes in a line
} as const;

const OVERLAP = {
  MIN_DISTANCE_MULTIPLIER: 3.75, // Multiplier for minDist to get actual minimum distance
} as const;

const DOUBLE_CIRCLE = {
  INNER_COUNT_RATIO: 0.4, // Ratio of notes placed in inner circle
} as const;

// Triangle geometry: sin(60°) ≈ 0.866 for equilateral triangle
const TRIANGLE_SIN_60 = 0.866;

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
  minDist: number = 0.08
): { x: number; y: number }[] {
  const positions: { x: number; y: number }[] = [];

  // Calculate base radius, scaling up slightly for larger groups
  let baseRadius = Math.min(radius * RADIUS.BASE_MULTIPLIER, RADIUS.MAX_BASE);
  if (totalNotes > 4) {
    baseRadius = Math.min(
      radius * RADIUS.LARGE_GROUP_MULTIPLIER,
      RADIUS.MAX_LARGE
    );
  }

  switch (pattern) {
    // Circular arrangement: notes evenly distributed around a circle
    case 'circle':
      for (let i = 0; i < totalNotes; i++) {
        // Start from top (-π/2) and go clockwise
        const angle = (i / totalNotes) * Math.PI * 2 - Math.PI / 2;
        positions.push({
          x: centerX + Math.cos(angle) * baseRadius,
          y: centerY + Math.sin(angle) * baseRadius,
        });
      }
      break;

    // Linear arrangement: notes in a straight line at random angle
    case 'line':
      const lineAngle = rng() * Math.PI * 2; // Random direction
      const dx = Math.cos(lineAngle);
      const dy = Math.sin(lineAngle);
      const totalLength = (totalNotes - 1) * LINE_PATTERN.SPACING;
      const halfLength = totalLength / 2;
      // Start position: center minus half the total length
      const startX = centerX - dx * halfLength;
      const startY = centerY - dy * halfLength;

      for (let i = 0; i < totalNotes; i++) {
        const x = startX + i * LINE_PATTERN.SPACING * dx;
        const y = startY + i * LINE_PATTERN.SPACING * dy;
        positions.push({
          x: Math.max(BOUNDS.MIN, Math.min(BOUNDS.MAX, x)),
          y: Math.max(BOUNDS.MIN, Math.min(BOUNDS.MAX, y)),
        });
      }
      fixOverlaps(positions, minDist);
      break;

    // Equilateral triangle: 3 points at 120° intervals
    case 'triangle':
      const triRadius = baseRadius;
      positions.push(
        { x: centerX, y: centerY - triRadius }, // Top vertex
        {
          x: centerX - triRadius * TRIANGLE_SIN_60,
          y: centerY + triRadius * 0.5,
        }, // Bottom-left
        {
          x: centerX + triRadius * TRIANGLE_SIN_60,
          y: centerY + triRadius * 0.5,
        } // Bottom-right
      );
      break;

    // Square or diamond: 4 points, randomly oriented
    case 'square':
      const sqSize = baseRadius * RADIUS.SQUARE_RATIO;
      const isDiamond = rng() > 0.5; // 50% chance for diamond orientation

      if (isDiamond) {
        // Diamond: points at cardinal directions
        positions.push(
          { x: centerX, y: centerY - sqSize }, // Top
          { x: centerX + sqSize, y: centerY }, // Right
          { x: centerX, y: centerY + sqSize }, // Bottom
          { x: centerX - sqSize, y: centerY } // Left
        );
      } else {
        // Square: corners at 45° angles
        positions.push(
          { x: centerX + sqSize, y: centerY - sqSize }, // Top-right
          { x: centerX + sqSize, y: centerY + sqSize }, // Bottom-right
          { x: centerX - sqSize, y: centerY + sqSize }, // Bottom-left
          { x: centerX - sqSize, y: centerY - sqSize } // Top-left
        );
      }
      break;

    // Regular polygons: 5-8 vertices evenly distributed
    case 'pentagon':
      for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
        positions.push({
          x: centerX + Math.cos(angle) * baseRadius,
          y: centerY + Math.sin(angle) * baseRadius,
        });
      }
      break;

    case 'hexagon':
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
        positions.push({
          x: centerX + Math.cos(angle) * baseRadius,
          y: centerY + Math.sin(angle) * baseRadius,
        });
      }
      break;

    case 'heptagon':
      for (let i = 0; i < 7; i++) {
        const angle = (i / 7) * Math.PI * 2 - Math.PI / 2;
        positions.push({
          x: centerX + Math.cos(angle) * baseRadius,
          y: centerY + Math.sin(angle) * baseRadius,
        });
      }
      break;

    case 'octagon':
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2 - Math.PI / 2;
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

      // Place inner circle notes
      for (let i = 0; i < innerCount; i++) {
        const angle = (i / innerCount) * Math.PI * 2;
        positions.push({
          x: centerX + Math.cos(angle) * innerRadius,
          y: centerY + Math.sin(angle) * innerRadius,
        });
      }

      // Place outer circle notes
      for (let i = 0; i < outerCount; i++) {
        const angle = (i / outerCount) * Math.PI * 2;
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

  // Clamp all positions to valid bounds and handle NaN/Infinity
  return positions.map(pos => {
    const x = isFinite(pos.x) ? pos.x : 0.5;
    const y = isFinite(pos.y) ? pos.y : 0.5;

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
 * @param minDist - Base minimum distance (will be scaled by OVERLAP.MIN_DISTANCE_MULTIPLIER)
 */
function fixOverlaps(
  positions: { x: number; y: number }[],
  minDist: number = 0.08
): void {
  // Scale minDist to get actual minimum distance between notes
  const minDistance = minDist * OVERLAP.MIN_DISTANCE_MULTIPLIER;

  for (let i = 0; i < positions.length; i++) {
    // Handle invalid positions by resetting to center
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

      const dx = positions[i].x - positions[j].x;
      const dy = positions[i].y - positions[j].y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      // If notes are too close, push them apart equally
      if (distance < minDistance && distance > 0) {
        const pushDistance = (minDistance - distance) / 2;
        const pushX = (dx / distance) * pushDistance;
        const pushY = (dy / distance) * pushDistance;

        // Push both notes in opposite directions
        positions[i].x += pushX;
        positions[i].y += pushY;
        positions[j].x -= pushX;
        positions[j].y -= pushY;

        // Clamp to bounds after pushing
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
}
