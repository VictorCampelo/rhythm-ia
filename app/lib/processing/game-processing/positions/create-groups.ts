import { GenerationSettings, OnsetData } from '@/lib/types/game-canvas-types';
import { balanceGroups } from './balance';
import { calculateAdaptiveGap } from './gap';
import { MAX_GROUP_SIZE_LIMIT, optimizeForGeometricShapes } from './shapes';
import { STRENGTH_THRESHOLD, detectStreams } from './streams';

export const TIME_COHERENCE_WEIGHT = 0.5;
export const RAPID_SEQUENCE_THRESHOLD = 0.12;
export const MAX_RAPID_GROUP_SIZE = 8;

export const createGroups = (
  onsets: OnsetData[],
  _isMobile: boolean,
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
          : 1;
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
