import { GenerationSettings, OnsetData } from '@/lib/types/game-canvas-types';

// ===== STREAM DETECTION CONSTANTS =====

/** Base time gap (ms) between notes to be considered part of a stream */
export const STREAM_TIME_GAP_MS = 100;

/** Minimum number of consecutive notes required to form a stream */
export const MIN_STREAM_SIZE = 2;

/** Minimum strength threshold for stream notes */
export const STRENGTH_THRESHOLD = 0.25;

// ===== INTERNAL CONFIGURATION =====

/** Maximum multiplier for stream time gap based on settings */
const MAX_TIME_GAP_MULTIPLIER = 1.5;

/** Reference value for normalizing maxTimeGapMs */
const TIME_GAP_REFERENCE_MS = 400;

/** Minimum allowed stream size regardless of settings */
const ABSOLUTE_MIN_STREAM_SIZE = 2;

/** Maximum allowed stream size regardless of settings */
const ABSOLUTE_MAX_STREAM_SIZE = 4;

/** Divisor for calculating stream size from minGroupSize */
const STREAM_SIZE_DIVISOR = 2;

/** Multiplier for flowDamping effect on strength threshold */
const FLOW_DAMPING_STRENGTH_FACTOR = 0.5;

/** Base tolerance for strength similarity between consecutive notes */
const BASE_STRENGTH_SIMILARITY_TOLERANCE = 0.4;

// ===== HELPER FUNCTIONS =====

/**
 * Calculates the effective stream time gap based on settings.
 * Considers maxTimeGapMs and flowStrength to adjust sensitivity.
 *
 * @param settings - Generation settings containing timing parameters
 * @returns Adjusted time gap in milliseconds for stream detection
 */
function calculateStreamTimeGap(settings: GenerationSettings): number {
  const normalizedTimeGap = Math.min(
    MAX_TIME_GAP_MULTIPLIER,
    settings.maxTimeGapMs / TIME_GAP_REFERENCE_MS
  );
  const baseGap = STREAM_TIME_GAP_MS * normalizedTimeGap;
  return baseGap * (1 + settings.flowStrength);
}

/**
 * Calculates the minimum number of notes required to form a stream.
 * Scales with minGroupSize setting but stays within absolute bounds.
 *
 * @param settings - Generation settings containing group size parameters
 * @returns Minimum stream size (clamped between 2 and 4)
 */
function calculateMinStreamSize(settings: GenerationSettings): number {
  const scaledSize = Math.round(
    MIN_STREAM_SIZE * (settings.minGroupSize / STREAM_SIZE_DIVISOR)
  );
  return Math.max(
    ABSOLUTE_MIN_STREAM_SIZE,
    Math.min(ABSOLUTE_MAX_STREAM_SIZE, scaledSize)
  );
}

/**
 * Calculates the strength threshold for stream notes.
 * Higher flowDamping results in stricter (higher) threshold.
 *
 * @param settings - Generation settings containing flow parameters
 * @returns Adjusted strength threshold
 */
function calculateStrengthThreshold(settings: GenerationSettings): number {
  return (
    STRENGTH_THRESHOLD *
    (1 + settings.flowDamping * FLOW_DAMPING_STRENGTH_FACTOR)
  );
}

/**
 * Calculates how similar consecutive note strengths must be.
 * Uses groupAngleCosineThreshold to adjust tolerance.
 *
 * @param settings - Generation settings containing angle threshold
 * @returns Maximum allowed strength difference between consecutive notes
 */
function calculateStrengthSimilarityTolerance(
  settings: GenerationSettings
): number {
  return (
    BASE_STRENGTH_SIMILARITY_TOLERANCE *
    (1 - settings.groupAngleCosineThreshold)
  );
}

/**
 * Checks if two consecutive onsets can be part of the same stream.
 *
 * @param current - Current onset being evaluated
 * @param previous - Previous onset in the sequence
 * @param streamTimeGap - Maximum time gap allowed
 * @param strengthTolerance - Maximum strength difference allowed
 * @returns True if current onset can continue the stream
 */
function canContinueStream(
  current: OnsetData,
  previous: OnsetData,
  streamTimeGap: number,
  strengthTolerance: number
): boolean {
  const timeDiffMs = (current.time - previous.time) * 1000;
  const strengthDiff = Math.abs(current.strength - previous.strength);

  return timeDiffMs <= streamTimeGap && strengthDiff < strengthTolerance;
}

/**
 * Collects consecutive onsets that form a potential stream.
 *
 * @param onsets - Array of all onsets
 * @param startIndex - Index to start collecting from
 * @param streamTimeGap - Maximum time gap between notes
 * @param strengthTolerance - Maximum strength difference between notes
 * @returns Array of onsets forming a potential stream
 */
function collectStreamGroup(
  onsets: OnsetData[],
  startIndex: number,
  streamTimeGap: number,
  strengthTolerance: number
): OnsetData[] {
  const group = [onsets[startIndex]];
  let currentIndex = startIndex + 1;

  while (currentIndex < onsets.length) {
    const current = onsets[currentIndex];
    const previous = onsets[currentIndex - 1];

    if (
      !canContinueStream(current, previous, streamTimeGap, strengthTolerance)
    ) {
      break;
    }

    group.push(current);
    currentIndex++;
  }

  return group;
}

/**
 * Calculates the average strength of a group of onsets.
 *
 * @param onsets - Array of onsets to average
 * @returns Average strength value
 */
function calculateAverageStrength(onsets: OnsetData[]): number {
  const totalStrength = onsets.reduce((sum, onset) => sum + onset.strength, 0);
  return totalStrength / onsets.length;
}

/**
 * Creates a stream onset from a group of consecutive onsets.
 * The stream uses the first onset as base, with averaged strength.
 *
 * @param streamGroup - Array of onsets forming the stream
 * @param minStrength - Minimum strength to apply
 * @returns Single onset representing the entire stream
 */
function createStreamOnset(
  streamGroup: OnsetData[],
  minStrength: number
): OnsetData {
  const avgStrength = calculateAverageStrength(streamGroup);

  return {
    ...streamGroup[0],
    noteStyle: 'stream',
    strength: Math.max(avgStrength, minStrength),
    subOnsets: streamGroup,
  };
}

// ===== MAIN FUNCTION =====

/**
 * Detects and consolidates rapid consecutive notes into streams.
 *
 * A stream is a sequence of notes played in quick succession with similar
 * strengths. Instead of treating each note individually, streams are
 * consolidated into a single "stream" note type that requires multiple
 * hits during gameplay.
 *
 * Detection criteria:
 * - Time gap between consecutive notes must be within streamTimeGap
 * - Strength difference must be within tolerance
 * - Minimum number of notes must be met
 *
 * @param onsets - Array of onset data to process
 * @param settings - Generation settings affecting detection sensitivity
 * @returns Processed onsets with streams consolidated
 *
 * @example
 * // Input: 5 rapid notes followed by 2 slow notes
 * // Output: 1 stream note (containing 5 sub-onsets) + 2 regular notes
 */
export function detectStreams(
  onsets: OnsetData[],
  settings: GenerationSettings
): OnsetData[] {
  if (onsets.length === 0) return [];

  // Calculate all thresholds from settings
  const streamTimeGap = calculateStreamTimeGap(settings);
  const minStreamSize = calculateMinStreamSize(settings);
  const strengthThreshold = calculateStrengthThreshold(settings);
  const strengthTolerance = calculateStrengthSimilarityTolerance(settings);

  const result: OnsetData[] = [];
  let currentIndex = 0;

  while (currentIndex < onsets.length) {
    const streamGroup = collectStreamGroup(
      onsets,
      currentIndex,
      streamTimeGap,
      strengthTolerance
    );

    const isValidStream = streamGroup.length >= minStreamSize;

    if (isValidStream) {
      result.push(createStreamOnset(streamGroup, strengthThreshold));
    } else {
      result.push(...streamGroup);
    }

    currentIndex += streamGroup.length;
  }

  return result;
}
