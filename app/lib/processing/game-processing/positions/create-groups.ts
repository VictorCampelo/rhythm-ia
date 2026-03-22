import {
  GenerationSettings,
  NoteType,
  OnsetData,
} from '@/lib/types/game-canvas-types';
import { balanceGroups } from './balance';
import { calculateAdaptiveGap } from './gap';
import { MAX_GROUP_SIZE_LIMIT, optimizeForGeometricShapes } from './shapes';
import { STRENGTH_THRESHOLD, detectStreams } from './streams';

// === GROUPING ALGORITHM CONSTANTS ===

// Weight for time coherence in grouping score calculation
export const TIME_COHERENCE_WEIGHT = 0.5;

// Time threshold (in seconds) to consider a sequence as "rapid" - notes closer than this form tighter groups
export const RAPID_SEQUENCE_THRESHOLD = 0.08;

// Maximum group size for rapid note sequences to prevent overly large groups in fast sections
export const MAX_RAPID_GROUP_SIZE = 4;

// Bonus score added when consecutive notes share the same pattern ID
export const PATTERN_CONTINUITY_BONUS = 0.1;

// Threshold for frequency similarity comparison (currently unused but reserved for future filtering)
export const FREQUENCY_SIMILARITY_THRESHOLD = 0.3;

// === GROUPING SCORE WEIGHTS ===
// These control how much each factor influences whether notes are grouped together

// Time score weight - how much the time gap between notes matters (higher = stricter time grouping)
const TIME_SCORE_WEIGHT = 0.5;

// Strength score weight - how much note strength similarity matters
const STRENGTH_SCORE_WEIGHT = 0.2;

// Frequency score weight - how much frequency band similarity matters
const FREQUENCY_SCORE_WEIGHT = 0.1;

// Penalty for strength differences (multiplier for strength diff calculation)
const STRENGTH_DIFF_PENALTY = 2.0;

// Bonus for notes of the same type (kick, snare, etc.)
const TYPE_CONSISTENCY_BONUS = 0.05;

// Bonus for notes marked as stream style
const STREAM_STYLE_BONUS = 0.1;

// === GROUP SIZE PENALTIES ===
// Penalties applied to discourage overly large groups

// Penalty when group reaches 3 notes
const GROUP_SIZE_3_PENALTY = -0.05;

// Penalty when group reaches 4+ notes
const GROUP_SIZE_4_PENALTY = -0.15;

// === GAP AND THRESHOLD MULTIPLIERS ===

// Multiplier for adaptive gap to make it tighter (lower = more aggressive splitting)
const ADAPTIVE_GAP_TIGHTNESS = 0.8;

// Multiplier for time gap cutoff (groups split if time exceeds gap * this value)
const TIME_GAP_CUTOFF_MULTIPLIER = 1.5;

// Strength factor boost for high-strength note pairs
const HIGH_STRENGTH_GAP_FACTOR = 1.05;

// Threshold adjustment for high-strength groups
const HIGH_STRENGTH_THRESHOLD_FACTOR = 1.0;

// Threshold adjustment for low-strength groups
const LOW_STRENGTH_THRESHOLD_FACTOR = 1.2;

// Per-note threshold increase to encourage splitting larger groups
const SIZE_THRESHOLD_INCREMENT = 0.05;

// === MERGE CONSTANTS ===

// Multiplier for adaptive gap when merging small adjacent groups (higher = more lenient merging)
const MERGE_GAP_MULTIPLIER = 2.0;
const TYPE_SPLIT_TIME_THRESHOLD_MS = 45;
const MIXED_GROUP_PENALTY = -0.25;
const DIFFERENT_TYPE_THRESHOLD_BONUS = 0.18;

const getDominantTypeForGroup = (group: OnsetData[]): NoteType => {
  const score: Record<NoteType, number> = {
    bass: 0,
    mid: 0,
    treble: 0,
    full: 0,
  };

  for (const onset of group) {
    score[onset.type] += onset.strength + (onset.flux || 0) * 0.5;
  }

  return (Object.entries(score).sort((a, b) => b[1] - a[1])[0]?.[0] ??
    'mid') as NoteType;
};

const areTypesCompatible = (
  a: NoteType,
  b: NoteType,
  timeDiffMs: number
): boolean => {
  if (a === b) return true;
  if (a === 'full' || b === 'full')
    return timeDiffMs <= TYPE_SPLIT_TIME_THRESHOLD_MS;
  return timeDiffMs <= TYPE_SPLIT_TIME_THRESHOLD_MS;
};

/**
 * Calculates frequency similarity between two onset data points.
 * Compares bass, mid, and treble frequency bands and returns a similarity score.
 * @returns Score from 0 (completely different) to 1 (identical)
 */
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

/**
 * Calculates a composite score determining how well an onset fits with the current group.
 * Higher scores indicate better fit (should stay in group), lower scores suggest splitting.
 *
 * Factors considered:
 * - Time coherence: Exponential decay based on time gap
 * - Strength similarity: How similar the note strengths are
 * - Frequency similarity: How similar the frequency profiles are
 * - Pattern continuity: Bonus for same pattern ID
 * - Type consistency: Bonus for same note type
 * - Group size penalty: Discourages overly large groups
 * - Stream handling: Bonus for stream-style notes
 */
const calculateGroupingScore = (
  onset: OnsetData,
  lastOnset: OnsetData,
  currentGroup: OnsetData[],
  effectiveGap: number,
  settings: GenerationSettings
): number => {
  const timeDiff = (onset.time - lastOnset.time) * 1000;

  // Time coherence with steeper exponential decay for more splits
  const timeScore = Math.exp(
    -timeDiff / (effectiveGap * ADAPTIVE_GAP_TIGHTNESS)
  );

  // Strength similarity with penalty for differences - influenced by angle threshold
  const strengthPenalty =
    STRENGTH_DIFF_PENALTY * (1 + (settings.groupAngleCosineThreshold || 0));
  const strengthDiff = Math.abs(onset.strength - lastOnset.strength);
  const strengthScore = Math.max(0, 1 - strengthDiff * strengthPenalty);

  // Frequency similarity
  const frequencyScore = calculateFrequencySimilarity(onset, lastOnset);

  // Pattern continuity bonus
  const patternBonus =
    onset.patternId === lastOnset.patternId ? PATTERN_CONTINUITY_BONUS : 0;

  // Type consistency bonus
  const typeBonus = onset.type === lastOnset.type ? TYPE_CONSISTENCY_BONUS : 0;
  const mixedTypePenalty =
    onset.type !== lastOnset.type ? MIXED_GROUP_PENALTY : 0;

  // Group momentum penalty for larger groups - discourage big groups
  const groupSizePenalty =
    currentGroup.length >= 4
      ? GROUP_SIZE_4_PENALTY
      : currentGroup.length >= 3
        ? GROUP_SIZE_3_PENALTY
        : 0;

  // Stream handling bonus
  const streamBonus =
    onset.noteStyle === 'stream' || lastOnset.noteStyle === 'stream'
      ? STREAM_STYLE_BONUS
      : 0;

  return (
    timeScore * TIME_SCORE_WEIGHT +
    strengthScore * STRENGTH_SCORE_WEIGHT +
    frequencyScore * FREQUENCY_SCORE_WEIGHT +
    patternBonus +
    typeBonus +
    mixedTypePenalty +
    groupSizePenalty +
    streamBonus
  );
};

/**
 * Determines whether a new group should be started for the given onset.
 * Uses multiple criteria including group size limits, time gaps, and grouping scores.
 */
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
  const dominantGroupType = getDominantTypeForGroup(currentGroup);

  if (!areTypesCompatible(onset.type, dominantGroupType, timeDiff)) return true;

  // Hard cutoff for time gaps
  if (timeDiff > effectiveGap * TIME_GAP_CUTOFF_MULTIPLIER) return true;

  const groupingScore = calculateGroupingScore(
    onset,
    lastOnset,
    currentGroup,
    effectiveGap,
    settings
  );

  // Dynamic threshold based on group strength
  const avgGroupStrength =
    currentGroup.reduce((sum, o) => sum + o.strength, 0) / currentGroup.length;
  const dynamicThreshold =
    TIME_COHERENCE_WEIGHT *
    (avgGroupStrength > STRENGTH_THRESHOLD
      ? HIGH_STRENGTH_THRESHOLD_FACTOR
      : LOW_STRENGTH_THRESHOLD_FACTOR);

  // Additional split chance based on group size
  const sizeAdjustedThreshold =
    dynamicThreshold +
    currentGroup.length * SIZE_THRESHOLD_INCREMENT +
    (onset.type !== dominantGroupType ? DIFFERENT_TYPE_THRESHOLD_BONUS : 0);

  return groupingScore < sizeAdjustedThreshold;
};

/**
 * Main grouping function that organizes onsets into logical groups for gameplay.
 *
 * Process:
 * 1. Sort onsets by time
 * 2. Detect and mark stream patterns
 * 3. Calculate adaptive time gap based on music characteristics
 * 4. Group onsets using grouping score algorithm
 * 5. Merge small adjacent groups that are close in time
 * 6. Balance groups to meet min/max size constraints
 * 7. Optimize for geometric shapes (triangles, squares, etc.)
 */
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
  const adaptiveGap =
    calculateAdaptiveGap(processedOnsets, settings) * ADAPTIVE_GAP_TIGHTNESS;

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

    // Calculate strength-adjusted gap
    const avgStrength = (onset.strength + lastOnset.strength) / 2;
    const strengthFactor =
      avgStrength > STRENGTH_THRESHOLD ? HIGH_STRENGTH_GAP_FACTOR : 1;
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

  // Post-process: merge small adjacent groups conservatively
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

/**
 * Merges small adjacent groups that are close in time.
 * This prevents having many tiny groups that don't meet minSize requirements.
 * Only merges if the time gap between groups is within the lenient threshold.
 */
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

    // Merge groups smaller than minSize with adjacent groups
    while (current.length < minSize && i + 1 < groups.length) {
      const next = groups[i + 1];
      const lastOfCurrent = current[current.length - 1];
      const firstOfNext = next[0];
      const timeDiff = (firstOfNext.time - lastOfCurrent.time) * 1000;
      const currentType = getDominantTypeForGroup(current);
      const nextType = getDominantTypeForGroup(next);

      // More lenient merging for small groups
      if (
        timeDiff < adaptiveGap * MERGE_GAP_MULTIPLIER &&
        areTypesCompatible(currentType, nextType, timeDiff)
      ) {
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
