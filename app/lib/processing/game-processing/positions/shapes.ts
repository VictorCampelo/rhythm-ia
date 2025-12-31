import { OnsetData } from '@/lib/types/game-canvas-types';

export const MAX_GROUP_SIZE_LIMIT = 8;
export const OPTIMAL_SHAPE_SIZES = [2, 3, 4, 5, 6, 7, 8] as const;

type ShapeSize = (typeof OPTIMAL_SHAPE_SIZES)[number];

function isOptimalSize(size: number): size is ShapeSize {
  return OPTIMAL_SHAPE_SIZES.includes(size as ShapeSize);
}

function findBestSplit(totalSize: number, maxSize: number): number[] {
  if (totalSize <= maxSize && isOptimalSize(totalSize)) {
    return [totalSize];
  }

  const effectiveMax = Math.min(maxSize, MAX_GROUP_SIZE_LIMIT);
  const validSizes = OPTIMAL_SHAPE_SIZES.filter(s => s <= effectiveMax);

  // Dynamic programming to find optimal split
  const dp: Map<number, number[]> = new Map();
  dp.set(0, []);

  for (let i = 1; i <= totalSize; i++) {
    let bestSplit: number[] | null = null;
    let bestScore = -Infinity;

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

function calculateSplitScore(split: number[], total: number): number {
  if (split.length === 0) return -Infinity;

  let score = 0;

  // Prefer fewer groups
  score -= split.length * 0.5;

  // Prefer optimal shape sizes
  for (const size of split) {
    if (isOptimalSize(size)) {
      score += 2;
      // Bonus for larger optimal shapes
      score += size * 0.1;
    } else {
      score -= 1;
    }
  }

  // Penalize very small groups
  for (const size of split) {
    if (size < 2) score -= 3;
    else if (size === 2) score += 0.5;
  }

  // Prefer balanced group sizes
  const avgSize = total / split.length;
  const variance = split.reduce((sum, s) => sum + Math.pow(s - avgSize, 2), 0);
  score -= variance * 0.1;

  return score;
}

function findClosestOptimalSize(size: number, maxSize: number): number {
  const effectiveMax = Math.min(maxSize, MAX_GROUP_SIZE_LIMIT);
  const validSizes = OPTIMAL_SHAPE_SIZES.filter(s => s <= effectiveMax);

  if (validSizes.length === 0) return size;

  return validSizes.reduce((closest, current) =>
    Math.abs(current - size) < Math.abs(closest - size) ? current : closest
  );
}

export function optimizeForGeometricShapes(
  groups: OnsetData[][],
  maxSize: number
): OnsetData[][] {
  const effectiveMaxSize = Math.min(maxSize, MAX_GROUP_SIZE_LIMIT);
  const { allOnsets, groupBoundaries } = flattenGroups(groups);

  if (allOnsets.length === 0) return [];

  const result: OnsetData[][] = [];

  for (let g = 0; g < groupBoundaries.length - 1; g++) {
    const groupOnsets = allOnsets.slice(
      groupBoundaries[g],
      groupBoundaries[g + 1]
    );
    if (groupOnsets.length === 0) continue;

    const processed = processGroup(groupOnsets, effectiveMaxSize);
    result.push(...processed);
  }

  return mergeSmallGroups(result, effectiveMaxSize);
}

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

function processGroup(
  groupOnsets: OnsetData[],
  effectiveMaxSize: number
): OnsetData[][] {
  if (
    groupOnsets.length <= effectiveMaxSize &&
    isOptimalSize(groupOnsets.length)
  ) {
    return [groupOnsets];
  }

  if (groupOnsets.length > effectiveMaxSize) {
    return splitGroup(groupOnsets, effectiveMaxSize);
  }

  return optimizeGroupSize(groupOnsets, effectiveMaxSize);
}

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

function optimizeGroupSize(
  groupOnsets: OnsetData[],
  effectiveMaxSize: number
): OnsetData[][] {
  const closestSize = findClosestOptimalSize(
    groupOnsets.length,
    effectiveMaxSize
  );

  if (closestSize >= groupOnsets.length) {
    return [groupOnsets];
  }

  const result: OnsetData[][] = [groupOnsets.slice(0, closestSize)];
  const remainder = groupOnsets.slice(closestSize);

  if (remainder.length > 0) {
    result.push(remainder);
  }

  return result;
}

function mergeSmallGroups(
  groups: OnsetData[][],
  maxSize: number
): OnsetData[][] {
  if (groups.length <= 1) return groups;

  const result: OnsetData[][] = [];
  let i = 0;

  while (i < groups.length) {
    const current = groups[i];

    // Try to merge small groups (size 1-2) with adjacent groups
    if (current.length < 3 && i + 1 < groups.length) {
      const next = groups[i + 1];
      const combined = current.length + next.length;

      if (combined <= maxSize && isOptimalSize(combined)) {
        result.push([...current, ...next]);
        i += 2;
        continue;
      }
    }

    // Try to merge with previous if current is too small
    if (current.length < 2 && result.length > 0) {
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
