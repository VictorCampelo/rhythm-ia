import { OnsetData } from '@/lib/types/game-canvas-types';

// ===== CONSTANTS =====

/** Maximum allowed size for any group of notes */
export const MAX_GROUP_SIZE_LIMIT = 8;

/** Sizes that map well to geometric shapes (pairs, triangles, squares, etc.) */
export const OPTIMAL_SHAPE_SIZES = [2, 3, 4, 5, 6, 7, 8] as const;

/** Minimum group size before attempting to merge with adjacent groups */
const MIN_MERGEABLE_SIZE = 3;

/** Group size considered too small to stand alone */
const MIN_STANDALONE_SIZE = 2;

// ===== SCORING WEIGHTS =====
/** Penalty per additional group (fewer groups = better) */
const GROUP_COUNT_PENALTY = 0.5;

/** Bonus for using an optimal shape size */
const OPTIMAL_SIZE_BONUS = 2;

/** Bonus multiplier for larger optimal shapes */
const LARGER_SHAPE_BONUS_MULTIPLIER = 0.1;

/** Penalty for non-optimal sizes */
const NON_OPTIMAL_PENALTY = 1;

/** Heavy penalty for single-element groups */
const SINGLE_ELEMENT_PENALTY = 3;

/** Small bonus for pairs (common musical pattern) */
const PAIR_BONUS = 0.5;

/** Multiplier for variance penalty (balanced sizes preferred) */
const VARIANCE_PENALTY_MULTIPLIER = 0.1;

// ===== TYPES =====

type ShapeSize = (typeof OPTIMAL_SHAPE_SIZES)[number];

// ===== HELPER FUNCTIONS =====

/**
 * Type guard to check if a size is one of the optimal shape sizes
 */
function isOptimalSize(size: number): size is ShapeSize {
  return OPTIMAL_SHAPE_SIZES.includes(size as ShapeSize);
}

/**
 * Uses dynamic programming to find the best way to split a total size
 * into optimal group sizes.
 *
 * Example: totalSize=9, maxSize=8 might return [4, 5] or [3, 3, 3]
 * depending on which scores better.
 */
function findBestSplit(totalSize: number, maxSize: number): number[] {
  // If already optimal, no split needed
  if (totalSize <= maxSize && isOptimalSize(totalSize)) {
    return [totalSize];
  }

  const effectiveMax = Math.min(maxSize, MAX_GROUP_SIZE_LIMIT);
  const validSizes = OPTIMAL_SHAPE_SIZES.filter(s => s <= effectiveMax);

  // DP table: maps remaining size to best split found
  const dp: Map<number, number[]> = new Map();
  dp.set(0, []);

  // Build up solutions for each size from 1 to totalSize
  for (let i = 1; i <= totalSize; i++) {
    let bestSplit: number[] | null = null;
    let bestScore = -Infinity;

    // Try each valid size as the last group
    for (const size of validSizes) {
      if (size > i) continue;

      const prev = dp.get(i - size);
      if (prev === undefined) continue;

      const newSplit = [...prev, size];
      const score = calculateSplitScore(newSplit, totalSize);

      if (score > bestScore) {
        bestScore = score;
        bestSplit = newSplit;
      }
    }

    // Fallback: allow non-optimal sizes if no valid split found
    if (!bestSplit && i <= effectiveMax) {
      const prev = dp.get(0);
      if (prev) {
        bestSplit = [i];
      }
    }

    if (bestSplit) {
      dp.set(i, bestSplit);
    }
  }

  return dp.get(totalSize) ?? [totalSize];
}

/**
 * Calculates a quality score for a proposed split.
 * Higher scores indicate better splits.
 *
 * Factors considered:
 * - Fewer groups is better
 * - Optimal shape sizes get bonuses
 * - Larger shapes get slight preference
 * - Single-element groups are heavily penalized
 * - Balanced group sizes are preferred
 */
function calculateSplitScore(split: number[], total: number): number {
  if (split.length === 0) return -Infinity;

  let score = 0;

  // Prefer fewer groups
  score -= split.length * GROUP_COUNT_PENALTY;

  // Evaluate each group size
  for (const size of split) {
    if (isOptimalSize(size)) {
      score += OPTIMAL_SIZE_BONUS;
      // Bonus for larger optimal shapes (more visually interesting)
      score += size * LARGER_SHAPE_BONUS_MULTIPLIER;
    } else {
      score -= NON_OPTIMAL_PENALTY;
    }
  }

  // Penalize very small groups
  for (const size of split) {
    if (size < MIN_STANDALONE_SIZE) {
      score -= SINGLE_ELEMENT_PENALTY;
    } else if (size === MIN_STANDALONE_SIZE) {
      score += PAIR_BONUS;
    }
  }

  // Prefer balanced group sizes (low variance)
  const avgSize = total / split.length;
  const variance = split.reduce((sum, s) => sum + Math.pow(s - avgSize, 2), 0);
  score -= variance * VARIANCE_PENALTY_MULTIPLIER;

  return score;
}

/**
 * Finds the closest optimal size to the given size,
 * respecting the maximum size constraint.
 */
function findClosestOptimalSize(size: number, maxSize: number): number {
  const effectiveMax = Math.min(maxSize, MAX_GROUP_SIZE_LIMIT);
  const validSizes = OPTIMAL_SHAPE_SIZES.filter(s => s <= effectiveMax);

  if (validSizes.length === 0) return size;

  return validSizes.reduce((closest, current) =>
    Math.abs(current - size) < Math.abs(closest - size) ? current : closest
  );
}

/**
 * Flattens nested groups into a single array while tracking
 * where each original group's boundaries were.
 */
function flattenGroups(groups: OnsetData[][]): {
  allOnsets: OnsetData[];
  groupBoundaries: number[];
} {
  const allOnsets: OnsetData[] = [];
  const groupBoundaries: number[] = [0];

  for (const group of groups) {
    if (group.length > 0) {
      allOnsets.push(...group);
      groupBoundaries.push(allOnsets.length);
    }
  }

  return { allOnsets, groupBoundaries };
}

/**
 * Processes a single group, deciding whether to keep it as-is,
 * split it, or optimize its size.
 */
function processGroup(
  groupOnsets: OnsetData[],
  effectiveMaxSize: number
): OnsetData[][] {
  // Already optimal - keep as-is
  if (
    groupOnsets.length <= effectiveMaxSize &&
    isOptimalSize(groupOnsets.length)
  ) {
    return [groupOnsets];
  }

  // Too large - must split
  if (groupOnsets.length > effectiveMaxSize) {
    return splitGroup(groupOnsets, effectiveMaxSize);
  }

  // Try to optimize to a better shape size
  return optimizeGroupSize(groupOnsets, effectiveMaxSize);
}

/**
 * Splits a large group into smaller optimal-sized chunks
 * using the best split algorithm.
 */
function splitGroup(
  groupOnsets: OnsetData[],
  effectiveMaxSize: number
): OnsetData[][] {
  const result: OnsetData[][] = [];
  const splitSizes = findBestSplit(groupOnsets.length, effectiveMaxSize);
  let offset = 0;

  for (const size of splitSizes) {
    const chunk = groupOnsets.slice(offset, offset + size);
    if (chunk.length > 0) {
      result.push(chunk);
    }
    offset += size;
  }

  return result;
}

/**
 * Attempts to adjust a group to the closest optimal size.
 * May create a remainder group if trimming is needed.
 */
function optimizeGroupSize(
  groupOnsets: OnsetData[],
  effectiveMaxSize: number
): OnsetData[][] {
  const closestSize = findClosestOptimalSize(
    groupOnsets.length,
    effectiveMaxSize
  );

  // If closest optimal is larger or equal, keep the group as-is
  if (closestSize >= groupOnsets.length) {
    return [groupOnsets];
  }

  // Trim to closest optimal size, remainder becomes new group
  const result: OnsetData[][] = [groupOnsets.slice(0, closestSize)];
  const remainder = groupOnsets.slice(closestSize);

  if (remainder.length > 0) {
    result.push(remainder);
  }

  return result;
}

/**
 * Post-processing step that merges small groups with adjacent groups
 * when it results in a better overall structure.
 */
function mergeSmallGroups(
  groups: OnsetData[][],
  maxSize: number
): OnsetData[][] {
  if (groups.length <= 1) return groups;

  const result: OnsetData[][] = [];
  let i = 0;

  while (i < groups.length) {
    const current = groups[i];

    // Try to merge small groups (size < 3) with next group
    if (current.length < MIN_MERGEABLE_SIZE && i + 1 < groups.length) {
      const next = groups[i + 1];
      const combined = current.length + next.length;

      if (combined <= maxSize && isOptimalSize(combined)) {
        result.push([...current, ...next]);
        i += 2;
        continue;
      }
    }

    // Try to merge with previous if current is too small to stand alone
    if (current.length < MIN_STANDALONE_SIZE && result.length > 0) {
      const prev = result[result.length - 1];
      const combined = prev.length + current.length;

      if (combined <= maxSize) {
        result[result.length - 1] = [...prev, ...current];
        i++;
        continue;
      }
    }

    result.push(current);
    i++;
  }

  return result.filter(g => g.length > 0);
}

// ===== MAIN EXPORT =====

/**
 * Main function that optimizes note groups for geometric shape rendering.
 *
 * This function takes groups of musical notes (onsets) and reorganizes them
 * into sizes that work well with geometric patterns (circles, triangles, etc.).
 *
 * The optimization process:
 * 1. Flattens all groups while preserving boundaries
 * 2. Processes each group (split if too large, optimize if non-optimal)
 * 3. Merges small groups that would look better combined
 *
 * @param groups - Array of note groups to optimize
 * @param maxSize - Maximum allowed group size
 * @returns Optimized array of note groups
 */
export function optimizeForGeometricShapes(
  groups: OnsetData[][],
  maxSize: number
): OnsetData[][] {
  const effectiveMaxSize = Math.min(maxSize, MAX_GROUP_SIZE_LIMIT);
  const { allOnsets, groupBoundaries } = flattenGroups(groups);

  if (allOnsets.length === 0) return [];

  const result: OnsetData[][] = [];

  // Process each original group
  for (let g = 0; g < groupBoundaries.length - 1; g++) {
    const groupOnsets = allOnsets.slice(
      groupBoundaries[g],
      groupBoundaries[g + 1]
    );
    if (groupOnsets.length === 0) continue;

    const processed = processGroup(groupOnsets, effectiveMaxSize);
    result.push(...processed);
  }

  // Final pass to merge any small remaining groups
  return mergeSmallGroups(result, effectiveMaxSize);
}
