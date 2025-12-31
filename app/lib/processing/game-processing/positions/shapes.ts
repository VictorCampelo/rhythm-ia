import { OnsetData } from '@/lib/types/game-canvas-types';

export const MAX_GROUP_SIZE_LIMIT = 8;
export const OPTIMAL_SHAPE_SIZES = {
  line: 2,
  triangle: 3,
  square: 4,
  pentagon: 5,
  hexagon: 6,
  heptagon: 7,
  octagon: 8,
};

export function optimizeForGeometricShapes(
  groups: OnsetData[][],
  maxSize: number
): OnsetData[][] {
  const optimized: OnsetData[][] = [];
  const effectiveMaxSize = Math.min(maxSize, MAX_GROUP_SIZE_LIMIT);
  const limitedOptimalSizes = {
    line: 2,
    triangle: 3,
    square: 4,
    pentagon: 5,
    hexagon: 6,
    heptagon: 7,
    octagon: 8,
  };

  for (let i = 0; i < groups.length; i++) {
    const currentGroup = groups[i];

    if (currentGroup.length === 0) continue;

    if (
      currentGroup.length <= effectiveMaxSize &&
      Object.values(limitedOptimalSizes).includes(currentGroup.length)
    ) {
      optimized.push(currentGroup);
      continue;
    }

    if (currentGroup.length > effectiveMaxSize) {
      let remaining = [...currentGroup];

      while (remaining.length >= 3) {
        let optimalSize: number;

        if (remaining.length >= 8) {
          optimalSize = 8;
        } else if (remaining.length >= 7) {
          optimalSize = 7;
        } else if (remaining.length >= 6) {
          optimalSize = 6;
        } else if (remaining.length >= 5) {
          optimalSize = 5;
        } else if (remaining.length >= 4) {
          optimalSize = 4;
        } else {
          optimalSize = 3;
        }

        const chunk = remaining.slice(
          0,
          Math.min(optimalSize, effectiveMaxSize)
        );
        optimized.push(chunk);
        remaining = remaining.slice(chunk.length);
      }

      if (remaining.length > 0) {
        if (
          optimized.length > 0 &&
          optimized[optimized.length - 1].length + remaining.length <=
            effectiveMaxSize
        ) {
          optimized[optimized.length - 1].push(...remaining);
        } else {
          optimized.push(remaining);
        }
      }
    } else {
      const optimalSizes = Object.values(limitedOptimalSizes).filter(
        size => size <= effectiveMaxSize
      );
      const closest = optimalSizes.reduce((prev, curr) =>
        Math.abs(curr - currentGroup.length) <
        Math.abs(prev - currentGroup.length)
          ? curr
          : prev
      );

      if (closest > currentGroup.length && i + 1 < groups.length) {
        const needed = closest - currentGroup.length;
        const nextGroup = groups[i + 1];

        if (
          nextGroup.length > needed &&
          currentGroup.length + needed <= effectiveMaxSize
        ) {
          const newGroup = [...currentGroup, ...nextGroup.slice(0, needed)];
          const remainingNext = nextGroup.slice(needed);

          optimized.push(newGroup);
          groups[i + 1] = remainingNext;
        } else {
          optimized.push(currentGroup);
        }
      } else if (closest < currentGroup.length && closest >= 3) {
        optimized.push(currentGroup.slice(0, closest));

        const remaining = currentGroup.slice(closest);
        if (remaining.length > 0) {
          groups.splice(i + 1, 0, remaining);
        }
      } else {
        optimized.push(currentGroup);
      }
    }
  }

  return optimized.filter(group => group.length <= effectiveMaxSize);
}
