import { OnsetData } from '../shared/types';

const MIN_MOBILE_GROUP_SIZE = 1;
const MAX_MOBILE_GROUP_SIZE = 10;
const MIN_DESKTOP_GROUP_SIZE = 1;
const MAX_DESKTOP_GROUP_SIZE = 10;
const TIME_WEIGHT = 0.7;
const STRENGTH_WEIGHT = 0.3;
const PATTERN_WEIGHT = 0.1;
const TIME_SCALE_FACTOR = 1000;
const TIME_NORMALIZATION_FACTOR = 500;
const MAX_TIME_GAP_MS = 450;
const STREAM_TIME_GAP_MS = 150;
const MIN_STREAM_SIZE = 3;
const STRENGTH_THRESHOLD = 0.35;
const ADAPTIVE_GAP_MULTIPLIER = 1.3;
const GROUP_MERGE_THRESHOLD = 1.5;
const GEOMETRIC_SHAPES = ['triangle', 'square', 'pentagon'];
const OPTIMAL_SHAPE_SIZES = {
  triangle: 3,
  square: 4,
  pentagon: 5,
  hexagon: 6,
};

const getMinMax = (isMobile: boolean) => ({
  min: isMobile ? MIN_MOBILE_GROUP_SIZE : MIN_DESKTOP_GROUP_SIZE,
  max: isMobile ? MAX_MOBILE_GROUP_SIZE : MAX_DESKTOP_GROUP_SIZE,
});

function calculateDistance(a: OnsetData, b: OnsetData): number {
  const timeDiff = Math.abs(a.time - b.time) * TIME_SCALE_FACTOR;
  const strengthDiff = Math.abs(a.strength - b.strength);
  const patternDiff = a.patternId === b.patternId ? 0 : 1;
  return (
    TIME_WEIGHT * (timeDiff / TIME_NORMALIZATION_FACTOR) +
    STRENGTH_WEIGHT * strengthDiff +
    PATTERN_WEIGHT * patternDiff
  );
}

// Calcula o gap adaptativo entre onsets baseado na mediana dos intervalos
function calculateAdaptiveGap(onsets: OnsetData[]): number {
  if (onsets.length < 2) return MAX_TIME_GAP_MS;
  const intervals: number[] = [];
  for (let i = 1; i < onsets.length; i++) {
    intervals.push((onsets[i].time - onsets[i - 1].time) * 1000);
  }
  intervals.sort((a, b) => a - b);
  const q3 = intervals[Math.floor(intervals.length * 0.75)];
  return Math.min(MAX_TIME_GAP_MS, q3 * ADAPTIVE_GAP_MULTIPLIER);
}

// Agrupa onsets em "streams" se estiverem próximos no tempo
function detectStreams(onsets: OnsetData[]): OnsetData[] {
  const result: OnsetData[] = [];
  let i = 0;
  while (i < onsets.length) {
    const streamGroup = [onsets[i]];
    let j = i + 1;
    while (
      j < onsets.length &&
      (onsets[j].time - onsets[j - 1].time) * 1000 <= STREAM_TIME_GAP_MS &&
      Math.abs(onsets[j].strength - onsets[j - 1].strength) < 0.4
    ) {
      streamGroup.push(onsets[j]);
      j++;
    }
    if (streamGroup.length >= MIN_STREAM_SIZE) {
      const avgStrength =
        streamGroup.reduce((sum, o) => sum + o.strength, 0) /
        streamGroup.length;
      result.push({
        ...streamGroup[0],
        noteStyle: 'stream',
        strength: Math.max(avgStrength, STRENGTH_THRESHOLD),
        subOnsets: streamGroup,
      });
    } else {
      result.push(...streamGroup);
    }
    i = j;
  }
  return result;
}

// Ajusta tamanhos de grupos para formar padrões geométricos ideais
function optimizeForGeometricShapes(
  groups: OnsetData[][],
  maxSize: number
): OnsetData[][] {
  const optimized: OnsetData[][] = [];

  for (let i = 0; i < groups.length; i++) {
    const currentGroup = groups[i];

    // Skip empty groups
    if (currentGroup.length === 0) continue;

    // If group is already an optimal shape size, keep it
    if (Object.values(OPTIMAL_SHAPE_SIZES).includes(currentGroup.length)) {
      optimized.push(currentGroup);
      continue;
    }

    // For larger groups, find the closest optimal shape size
    if (currentGroup.length > Math.max(...Object.values(OPTIMAL_SHAPE_SIZES))) {
      let remaining = [...currentGroup];

      // Create optimal shape groups
      while (remaining.length >= 3) {
        let optimalSize: number;

        if (remaining.length >= 6) {
          optimalSize = 6; // hexagon
        } else if (remaining.length >= 5) {
          optimalSize = 5; // pentagon
        } else if (remaining.length >= 4) {
          optimalSize = 4; // square
        } else {
          optimalSize = 3; // triangle
        }

        optimized.push(remaining.slice(0, optimalSize));
        remaining = remaining.slice(optimalSize);
      }

      // Add any remaining notes to the last group if possible
      if (remaining.length > 0) {
        if (
          optimized.length > 0 &&
          optimized[optimized.length - 1].length + remaining.length <= maxSize
        ) {
          optimized[optimized.length - 1].push(...remaining);
        } else {
          optimized.push(remaining);
        }
      }
    } else {
      // For smaller groups, try to adjust to closest optimal shape
      const optimalSizes = Object.values(OPTIMAL_SHAPE_SIZES).filter(
        size => size <= maxSize
      );
      const closest = optimalSizes.reduce((prev, curr) =>
        Math.abs(curr - currentGroup.length) <
        Math.abs(prev - currentGroup.length)
          ? curr
          : prev
      );

      // If we need more notes and there's another group coming up
      if (closest > currentGroup.length && i + 1 < groups.length) {
        const needed = closest - currentGroup.length;
        const nextGroup = groups[i + 1];

        if (nextGroup.length > needed) {
          // Take notes from next group
          const newGroup = [...currentGroup, ...nextGroup.slice(0, needed)];
          const remainingNext = nextGroup.slice(needed);

          optimized.push(newGroup);

          // Replace next group with remaining notes
          groups[i + 1] = remainingNext;
        } else {
          // Not enough notes in next group, just keep current as is
          optimized.push(currentGroup);
        }
      } else if (closest < currentGroup.length && closest >= 3) {
        // If we need to reduce size, split into optimal shapes
        optimized.push(currentGroup.slice(0, closest));

        const remaining = currentGroup.slice(closest);
        if (remaining.length > 0) {
          // Add remaining notes back to be processed
          groups.splice(i + 1, 0, remaining);
        }
      } else {
        // Keep as is if close enough or if we can't fix it
        optimized.push(currentGroup);
      }
    }
  }

  return optimized;
}

// Balanceia grupos para respeitar min/max, fundindo ou dividindo conforme necessário
function balanceGroups(
  groups: OnsetData[][],
  minSize: number,
  maxSize: number
): OnsetData[][] {
  const balanced: OnsetData[][] = [];
  let i = 0;

  while (i < groups.length) {
    let currentGroup = groups[i];

    if (currentGroup.length < minSize) {
      const prevGroup = balanced[balanced.length - 1];
      const nextGroup = groups[i + 1];

      const mergeWithPrevCost = prevGroup
        ? calculateDistance(prevGroup[prevGroup.length - 1], currentGroup[0])
        : Infinity;
      const mergeWithNextCost = nextGroup
        ? calculateDistance(currentGroup[currentGroup.length - 1], nextGroup[0])
        : Infinity;

      if (
        prevGroup &&
        prevGroup.length + currentGroup.length <= maxSize &&
        mergeWithPrevCost < mergeWithNextCost &&
        mergeWithPrevCost < GROUP_MERGE_THRESHOLD
      ) {
        prevGroup.push(...currentGroup);
      } else if (
        nextGroup &&
        currentGroup.length + nextGroup.length <= maxSize &&
        mergeWithNextCost < GROUP_MERGE_THRESHOLD
      ) {
        currentGroup.push(...nextGroup);
        groups.splice(i + 1, 1);
        balanced.push(currentGroup);
      } else {
        balanced.push(currentGroup);
      }
    } else {
      while (currentGroup.length > maxSize) {
        const chunk = currentGroup.slice(0, maxSize);
        balanced.push(chunk);
        currentGroup = currentGroup.slice(maxSize);
      }
      if (currentGroup.length > 0) {
        balanced.push(currentGroup);
      }
    }
    i++;
  }
  return balanced.filter(g => g.length > 0);
}

// Algoritmo principal de agrupamento de onsets para notas jogáveis
export const createGroups = (
  onsets: OnsetData[],
  isMobile: boolean
): OnsetData[][] => {
  if (onsets.length === 0) return [];
  const { min: MIN_GROUP_SIZE, max: MAX_GROUP_SIZE } = getMinMax(isMobile);
  const sortedOnsets = [...onsets].sort((a, b) => a.time - b.time);
  if (sortedOnsets.length < MIN_GROUP_SIZE) {
    return [sortedOnsets];
  }

  // 1. Detecta streams (sequências rápidas)
  const processedOnsets = detectStreams(sortedOnsets);

  // 2. Calcula gap adaptativo para separar grupos de acordo com a densidade da música
  const adaptiveGap = calculateAdaptiveGap(processedOnsets);

  // 3. Agrupa onsets sequenciais respeitando o gap e o tamanho máximo
  const initialGroups: OnsetData[][] = [];
  let currentGroup: OnsetData[] = [];
  for (const onset of processedOnsets) {
    if (currentGroup.length === 0) {
      currentGroup.push(onset);
    } else {
      const lastOnset = currentGroup[currentGroup.length - 1];
      const timeDiff = (onset.time - lastOnset.time) * 1000;
      const strengthFactor =
        (onset.strength + lastOnset.strength) / 2 > STRENGTH_THRESHOLD
          ? 1.2
          : 1.0;
      const effectiveGap = adaptiveGap * strengthFactor;

      if (
        (timeDiff <= effectiveGap || onset.noteStyle === 'stream') &&
        currentGroup.length < MAX_GROUP_SIZE
      ) {
        currentGroup.push(onset);
      } else {
        if (currentGroup.length > 0) {
          initialGroups.push(currentGroup);
        }
        currentGroup = [onset];
      }
    }
  }
  if (currentGroup.length > 0) {
    initialGroups.push(currentGroup);
  }

  // 4. Balanceia grupos para evitar grupos muito pequenos
  const balancedGroups = balanceGroups(
    initialGroups,
    MIN_GROUP_SIZE,
    MAX_GROUP_SIZE
  );

  // 5. Otimiza para formar padrões geométricos
  return optimizeForGeometricShapes(balancedGroups, MAX_GROUP_SIZE);
};
