import { GenerationSettings, OnsetData } from '@/lib/types/game-canvas-types';
import { balanceGroups } from './balance';
import { calculateAdaptiveGap } from './gap';
import { MAX_GROUP_SIZE_LIMIT, optimizeForGeometricShapes } from './shapes';
import { STRENGTH_THRESHOLD, detectStreams } from './streams';

export const TIME_COHERENCE_WEIGHT = 0.5;
export const RAPID_SEQUENCE_THRESHOLD = 0.08;
export const MAX_RAPID_GROUP_SIZE = 4;
export const PATTERN_CONTINUITY_BONUS = 0.1;
export const FREQUENCY_SIMILARITY_THRESHOLD = 0.3;

const calculateFrequencySimilarity = (a: OnsetData, b: OnsetData): number => {
  if (!a.frequency || !b.frequency) return 0.5;

  const bassDiff = Math.abs((a.frequency.bass || 0) - (b.frequency.bass || 0));
  const midDiff = Math.abs((a.frequency.mid || 0) - (b.frequency.mid || 0));
  const trebleDiff = Math.abs(
    (a.frequency.treble || 0) - (b.frequency.treble || 0)
  );

  const avgDiff = (bassDiff + midDiff + trebleDiff) / 3;
  return Math.max(0, 1 - avgDiff);
};

const calculateGroupingScore = (
  onset: OnsetData,
  lastOnset: OnsetData,
  currentGroup: OnsetData[],
  effectiveGap: number,
  settings: GenerationSettings
): number => {
  const timeDiff = (onset.time - lastOnset.time) * 1000;

  // Time coherence with steeper exponential decay for more splits
  const timeScore = Math.exp(-timeDiff / (effectiveGap * 0.8));

  // Strength similarity with higher penalty
  const strengthDiff = Math.abs(onset.strength - lastOnset.strength);
  const strengthScore = Math.max(0, 1 - strengthDiff * 2.0);

  // Frequency similarity
  const frequencyScore = calculateFrequencySimilarity(onset, lastOnset);

  // Pattern continuity bonus (reduced)
  const patternBonus =
    onset.patternId === lastOnset.patternId ? PATTERN_CONTINUITY_BONUS : 0;

  // Type consistency bonus (reduced)
  const typeBonus = onset.type === lastOnset.type ? 0.05 : 0;

  // Group momentum penalty for larger groups - discourage big groups
  const groupSizePenalty =
    currentGroup.length >= 4 ? -0.15 : currentGroup.length >= 3 ? -0.05 : 0;

  // Stream handling (reduced)
  const streamBonus =
    onset.noteStyle === 'stream' || lastOnset.noteStyle === 'stream' ? 0.1 : 0;

  return (
    timeScore * 0.5 +
    strengthScore * 0.2 +
    frequencyScore * 0.1 +
    patternBonus +
    typeBonus +
    groupSizePenalty +
    streamBonus
  );
};

const shouldStartNewGroup = (
  onset: OnsetData,
  currentGroup: OnsetData[],
  effectiveGap: number,
  effectiveMaxSize: number,
  settings: GenerationSettings
): boolean => {
  if (currentGroup.length === 0) return false;

  if (currentGroup.length >= effectiveMaxSize) return true;

  const lastOnset = currentGroup[currentGroup.length - 1];
  const timeDiff = (onset.time - lastOnset.time) * 1000;

  // Lower cutoff for time gaps
  if (timeDiff > effectiveGap * 1.5) return true;

  const groupingScore = calculateGroupingScore(
    onset,
    lastOnset,
    currentGroup,
    effectiveGap,
    settings
  );

  // Higher threshold means more splits
  const avgGroupStrength =
    currentGroup.reduce((sum, o) => sum + o.strength, 0) / currentGroup.length;
  const dynamicThreshold =
    TIME_COHERENCE_WEIGHT * (avgGroupStrength > STRENGTH_THRESHOLD ? 1.0 : 1.2);

  // Additional split chance based on group size
  const sizeAdjustedThreshold = dynamicThreshold + currentGroup.length * 0.05;

  return groupingScore < sizeAdjustedThreshold;
};

export const createGroups = (
  onsets: OnsetData[],
  _isMobile: boolean,
  settings: GenerationSettings
): OnsetData[][] => {
  if (onsets.length === 0) return [];

  const { minGroupSize, maxGroupSize } = settings;

  const adjustedMaxSize = maxGroupSize;

  const sortedOnsets = [...onsets].sort((a, b) => a.time - b.time);

  if (sortedOnsets.length < minGroupSize) {
    return [sortedOnsets];
  }

  const processedOnsets = detectStreams(sortedOnsets, settings);
  const adaptiveGap = calculateAdaptiveGap(processedOnsets, settings) * 0.8; // Tighter gap

  const initialGroups: OnsetData[][] = [];
  let currentGroup: OnsetData[] = [];

  for (const element of processedOnsets) {
    const onset = element;

    if (currentGroup.length === 0) {
      currentGroup.push(onset);
      continue;
    }

    const lastOnset = currentGroup.at(-1)!;
    const timeDiff = (onset.time - lastOnset.time) * 1000;

    // Calculate strength-adjusted gap (less generous)
    const avgStrength = (onset.strength + lastOnset.strength) / 2;
    const strengthFactor = avgStrength > STRENGTH_THRESHOLD ? 1.05 : 1;
    const effectiveGap = adaptiveGap * strengthFactor;

    // Determine max size based on sequence characteristics
    const isRapidSequence = timeDiff < RAPID_SEQUENCE_THRESHOLD * 1000;
    const effectiveMaxSize = Math.min(
      isRapidSequence ? MAX_RAPID_GROUP_SIZE : adjustedMaxSize,
      MAX_GROUP_SIZE_LIMIT
    );

    if (
      shouldStartNewGroup(
        onset,
        currentGroup,
        effectiveGap,
        effectiveMaxSize,
        settings
      )
    ) {
      if (currentGroup.length > 0) {
        initialGroups.push(currentGroup);
      }
      currentGroup = [onset];
    } else {
      currentGroup.push(onset);
    }
  }

  if (currentGroup.length > 0) {
    initialGroups.push(currentGroup);
  }

  // Post-process: merge only very small groups, be more conservative
  const mergedGroups = mergeSmallAdjacentGroups(
    initialGroups,
    minGroupSize,
    adaptiveGap
  );

  const balancedGroups = balanceGroups(
    mergedGroups,
    minGroupSize,
    maxGroupSize
  );

  const finalMaxSize = Math.min(maxGroupSize, MAX_GROUP_SIZE_LIMIT);
  const finalGroups = optimizeForGeometricShapes(balancedGroups, finalMaxSize);

  const groupSizes = finalGroups.map(g => g.length);
  console.log(`🎯 Group creation complete:`, {
    minGroupSize,
    maxGroupSize,
    totalGroups: finalGroups.length,
    groupSizes,
    smallestGroup: Math.min(...groupSizes),
    largestGroup: Math.max(...groupSizes),
  });

  return finalGroups;
};

const mergeSmallAdjacentGroups = (
  groups: OnsetData[][],
  minSize: number,
  adaptiveGap: number
): OnsetData[][] => {
  if (groups.length <= 1) return groups;

  const result: OnsetData[][] = [];
  let i = 0;

  while (i < groups.length) {
    let current = groups[i];

    // Aggressively merge groups smaller than minSize
    while (current.length < minSize && i + 1 < groups.length) {
      const next = groups[i + 1];
      const lastOfCurrent = current[current.length - 1];
      const firstOfNext = next[0];
      const timeDiff = (firstOfNext.time - lastOfCurrent.time) * 1000;

      // More lenient merging for small groups
      if (timeDiff < adaptiveGap * 2.0) {
        current = [...current, ...next];
        i++;
      } else {
        break;
      }
    }

    result.push(current);
    i++;
  }

  return result;
};
