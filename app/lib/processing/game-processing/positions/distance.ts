import { OnsetData } from '@/lib/types/game-canvas-types';

/** Weight for time difference in distance calculation */
export const TIME_WEIGHT = 0.65;
/** Weight for strength difference in distance calculation */
export const STRENGTH_WEIGHT = 0.2;
/** Weight for pattern mismatch in distance calculation */
export const PATTERN_WEIGHT = 0.08;
/** Weight for frequency similarity in distance calculation */
export const FREQUENCY_WEIGHT = 0.07;
/** Conversion factor from seconds to milliseconds */
export const TIME_SCALE_FACTOR = 1000;
/** Normalization factor for time differences */
export const TIME_NORMALIZATION_FACTOR = 600;
/** Maximum distance value for clamping */
export const MAX_DISTANCE = 10;

/**
 * Calculates a weighted distance between two onset data points
 * considering time, strength, pattern, and frequency characteristics
 * @param a - First onset data point
 * @param b - Second onset data point
 * @returns Normalized distance value between 0 and MAX_DISTANCE
 */
export function calculateDistance(a: OnsetData, b: OnsetData): number {
  const timeDiff = Math.abs(a.time - b.time) * TIME_SCALE_FACTOR;
  const normalizedTimeDiff = timeDiff / TIME_NORMALIZATION_FACTOR;

  const strengthDiff = Math.abs(a.strength - b.strength);

  const patternDiff = a.patternId === b.patternId ? 0 : 1;

  const frequencyDiff = calculateFrequencyDiff(a, b);

  const rawDistance =
    TIME_WEIGHT * normalizedTimeDiff +
    STRENGTH_WEIGHT * strengthDiff +
    PATTERN_WEIGHT * patternDiff +
    FREQUENCY_WEIGHT * frequencyDiff;

  return Math.min(MAX_DISTANCE, Math.max(0, rawDistance));
}

/**
 * Calculates the frequency difference between two onset data points
 * @param a - First onset data point
 * @param b - Second onset data point
 * @returns Normalized frequency difference (0-1)
 */
function calculateFrequencyDiff(a: OnsetData, b: OnsetData): number {
  if (!a.frequency || !b.frequency) return 0;

  const bassDiff = Math.abs(a.frequency.bass - b.frequency.bass);
  const midDiff = Math.abs(a.frequency.mid - b.frequency.mid);
  const trebleDiff = Math.abs(a.frequency.treble - b.frequency.treble);

  return (bassDiff + midDiff + trebleDiff) / 3;
}

/**
 * Checks if two onsets are temporally close enough to be considered neighbors
 * @param a - First onset data point
 * @param b - Second onset data point
 * @param threshold - Time threshold in milliseconds (default: 200ms)
 * @returns True if onsets are within threshold
 */
export function areTemporalNeighbors(
  a: OnsetData,
  b: OnsetData,
  threshold: number = 200
): boolean {
  const timeDiff = Math.abs(a.time - b.time) * TIME_SCALE_FACTOR;
  return timeDiff <= threshold;
}
