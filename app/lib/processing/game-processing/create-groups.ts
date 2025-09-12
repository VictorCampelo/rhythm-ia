import { GenerationSettings, OnsetData } from '@/lib/types/game-canvas-types';

const TIME_WEIGHT = 0.75;
const STRENGTH_WEIGHT = 0.25;
const PATTERN_WEIGHT = 0.08;
const TIME_SCALE_FACTOR = 1000;
const TIME_NORMALIZATION_FACTOR = 600;
const STREAM_TIME_GAP_MS = 100;
const MIN_STREAM_SIZE = 2;
const STRENGTH_THRESHOLD = 0.25;
const ADAPTIVE_GAP_MULTIPLIER = 1.0;
const GROUP_MERGE_THRESHOLD = 1.1;
const TIME_COHERENCE_WEIGHT = 0.5;
const RAPID_SEQUENCE_THRESHOLD = 0.12;
const MAX_RAPID_GROUP_SIZE = 8;
const MAX_GROUP_SIZE_LIMIT = 8;
const OPTIMAL_SHAPE_SIZES = {
  line: 2,
  triangle: 3,
  square: 4,
  pentagon: 5,
  hexagon: 6,
  heptagon: 7,
  octagon: 8,
};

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

function calculateAdaptiveGap(
  onsets: OnsetData[],
  settings: GenerationSettings
): number {
  if (onsets.length < 2) return settings.maxTimeGapMs;
  const intervals: number[] = [];
  for (let i = 1; i < onsets.length; i++) {
    intervals.push((onsets[i].time - onsets[i - 1].time) * 1000);
  }
  intervals.sort((a, b) => a - b);

  const median = intervals[Math.floor(intervals.length * 0.5)];
  const q3 = intervals[Math.floor(intervals.length * 0.75)];
  const adaptiveGap = median * 0.3 + q3 * 0.7;

  const difficultyMultiplier = Math.min(
    2.0,
    Math.max(0.6, settings.maxTimeGapMs / 500)
  );
  const coherentGap = Math.min(
    settings.maxTimeGapMs,
    adaptiveGap * ADAPTIVE_GAP_MULTIPLIER * difficultyMultiplier
  );

  return Math.max(coherentGap, settings.maxTimeGapMs * 0.3);
}

function detectStreams(
  onsets: OnsetData[],
  settings: GenerationSettings
): OnsetData[] {
  const result: OnsetData[] = [];
  let i = 0;

  // Ajustar constantes baseado na dificuldade
  const streamTimeGap =
    STREAM_TIME_GAP_MS * Math.min(1.5, settings.maxTimeGapMs / 400);
  const minStreamSize = Math.max(
    2,
    Math.min(4, Math.round(MIN_STREAM_SIZE * (settings.minGroupSize / 2)))
  );
  const strengthThreshold = STRENGTH_THRESHOLD;

  while (i < onsets.length) {
    const streamGroup = [onsets[i]];
    let j = i + 1;
    while (
      j < onsets.length &&
      (onsets[j].time - onsets[j - 1].time) * 1000 <= streamTimeGap &&
      Math.abs(onsets[j].strength - onsets[j - 1].strength) < 0.4
    ) {
      streamGroup.push(onsets[j]);
      j++;
    }
    if (streamGroup.length >= minStreamSize) {
      const avgStrength =
        streamGroup.reduce((sum, o) => sum + o.strength, 0) /
        streamGroup.length;
      result.push({
        ...streamGroup[0],
        noteStyle: 'stream',
        strength: Math.max(avgStrength, strengthThreshold),
        subOnsets: streamGroup,
      });
    } else {
      result.push(...streamGroup);
    }
    i = j;
  }
  return result;
}

function optimizeForGeometricShapes(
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
          optimalSize = 8; // octagon
        } else if (remaining.length >= 7) {
          optimalSize = 7; // heptagon
        } else if (remaining.length >= 6) {
          optimalSize = 6; // hexagon
        } else if (remaining.length >= 5) {
          optimalSize = 5; // pentagon
        } else if (remaining.length >= 4) {
          optimalSize = 4; // square
        } else {
          optimalSize = 3; // triangle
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

function balanceGroups(
  groups: OnsetData[][],
  minSize: number,
  maxSize: number
): OnsetData[][] {
  const balanced: OnsetData[][] = [];
  const effectiveMaxSize = Math.min(maxSize, MAX_GROUP_SIZE_LIMIT);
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
        prevGroup.length + currentGroup.length <= effectiveMaxSize &&
        mergeWithPrevCost < mergeWithNextCost &&
        mergeWithPrevCost < GROUP_MERGE_THRESHOLD
      ) {
        prevGroup.push(...currentGroup);
      } else if (
        nextGroup &&
        currentGroup.length + nextGroup.length <= effectiveMaxSize &&
        mergeWithNextCost < GROUP_MERGE_THRESHOLD
      ) {
        currentGroup.push(...nextGroup);
        groups.splice(i + 1, 1);
        balanced.push(currentGroup);
      } else {
        balanced.push(currentGroup);
      }
    } else {
      while (currentGroup.length > effectiveMaxSize) {
        const chunk = currentGroup.slice(0, effectiveMaxSize);
        balanced.push(chunk);
        currentGroup = currentGroup.slice(effectiveMaxSize);
      }
      if (currentGroup.length > 0) {
        balanced.push(currentGroup);
      }
    }
    i++;
  }
  return balanced.filter(g => g.length > 0);
}

export const createGroups = (
  onsets: OnsetData[],
  isMobile: boolean,
  settings: GenerationSettings
): OnsetData[][] => {
  if (onsets.length === 0) return [];
  const { minGroupSize, maxGroupSize } = settings;
  const sortedOnsets = [...onsets].sort((a, b) => a.time - b.time);
  if (sortedOnsets.length < minGroupSize) {
    return [sortedOnsets];
  }

  const processedOnsets = detectStreams(sortedOnsets, settings);
  const adaptiveGap = calculateAdaptiveGap(processedOnsets, settings);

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

      const isRapidSequence = timeDiff < RAPID_SEQUENCE_THRESHOLD * 1000;
      const timeCoherence = Math.exp(-timeDiff / (effectiveGap * 1.5));

      const effectiveMaxSize = Math.min(
        isRapidSequence ? MAX_RAPID_GROUP_SIZE : maxGroupSize,
        MAX_GROUP_SIZE_LIMIT
      );

      const shouldGroup =
        (timeDiff <= effectiveGap || onset.noteStyle === 'stream') &&
        currentGroup.length < effectiveMaxSize &&
        timeCoherence > TIME_COHERENCE_WEIGHT;

      if (shouldGroup) {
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

  const balancedGroups = balanceGroups(
    initialGroups,
    minGroupSize,
    maxGroupSize
  );

  const finalMaxSize = Math.min(maxGroupSize, MAX_GROUP_SIZE_LIMIT);
  return optimizeForGeometricShapes(balancedGroups, finalMaxSize);
};
