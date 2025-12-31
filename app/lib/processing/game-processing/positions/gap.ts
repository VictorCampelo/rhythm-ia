import { GenerationSettings, OnsetData } from '@/lib/types/game-canvas-types';

export const ADAPTIVE_GAP_MULTIPLIER = 1;

const MIN_INTERVALS_FOR_ANALYSIS = 4;
const OUTLIER_IQR_MULTIPLIER = 1.5;
const TEMPO_WEIGHT = 0.4;
const CONSISTENCY_WEIGHT = 0.3;
const PERCENTILE_WEIGHT = 0.3;

export function calculateAdaptiveGap(
  onsets: OnsetData[],
  settings: GenerationSettings
): number {
  if (onsets.length < 2) return settings.maxTimeGapMs;

  const intervals: number[] = [];
  for (let i = 1; i < onsets.length; i++) {
    intervals.push((onsets[i].time - onsets[i - 1].time) * 1000);
  }

  if (intervals.length < MIN_INTERVALS_FOR_ANALYSIS) {
    const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    return Math.min(
      settings.maxTimeGapMs,
      Math.max(avg * 1.2, settings.maxTimeGapMs * 0.3)
    );
  }

  intervals.sort((a, b) => a - b);

  const q1 = intervals[Math.floor(intervals.length * 0.25)];
  const median = intervals[Math.floor(intervals.length * 0.5)];
  const q3 = intervals[Math.floor(intervals.length * 0.75)];
  const iqr = q3 - q1;

  const lowerBound = q1 - OUTLIER_IQR_MULTIPLIER * iqr;
  const upperBound = q3 + OUTLIER_IQR_MULTIPLIER * iqr;
  const filteredIntervals = intervals.filter(
    i => i >= lowerBound && i <= upperBound
  );

  const cleanIntervals =
    filteredIntervals.length >= MIN_INTERVALS_FOR_ANALYSIS
      ? filteredIntervals
      : intervals;

  const cleanMean =
    cleanIntervals.reduce((a, b) => a + b, 0) / cleanIntervals.length;
  const variance =
    cleanIntervals.reduce((sum, i) => sum + Math.pow(i - cleanMean, 2), 0) /
    cleanIntervals.length;
  const stdDev = Math.sqrt(variance);
  const coefficientOfVariation = cleanMean > 0 ? stdDev / cleanMean : 1;

  const consistencyFactor = Math.max(0.5, 1 - coefficientOfVariation * 0.5);

  const tempoBasedGap = median * 1.5;

  const p60 = cleanIntervals[Math.floor(cleanIntervals.length * 0.6)];
  const p80 = cleanIntervals[Math.floor(cleanIntervals.length * 0.8)];
  const percentileGap = p60 * 0.4 + p80 * 0.6;

  const consistencyGap = cleanMean + stdDev * consistencyFactor;

  const adaptiveGap =
    tempoBasedGap * TEMPO_WEIGHT +
    percentileGap * PERCENTILE_WEIGHT +
    consistencyGap * CONSISTENCY_WEIGHT;

  const avgStrength =
    onsets.reduce((sum, o) => sum + o.strength, 0) / onsets.length;
  const strengthMultiplier = 0.8 + avgStrength * 0.4;

  const difficultyMultiplier = Math.min(
    1.8,
    Math.max(0.5, settings.maxTimeGapMs / 450)
  );

  const finalGap =
    adaptiveGap *
    ADAPTIVE_GAP_MULTIPLIER *
    difficultyMultiplier *
    strengthMultiplier;

  const minGap = Math.max(settings.maxTimeGapMs * 0.25, median * 0.5);
  const maxGap = settings.maxTimeGapMs * 1.2;

  return Math.min(maxGap, Math.max(minGap, finalGap));
}
