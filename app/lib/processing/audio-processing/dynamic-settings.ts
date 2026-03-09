import type { AudioStats } from './statistics';
import type { Difficulty, GenerationSettings } from '../../types/game-canvas-types';

const difficultyMultipliers: Record<Difficulty, { sensitivity: number; density: number }> = {
  easy: { sensitivity: 0.5, density: 0.6 },
  medium: { sensitivity: 1, density: 1 },
  hard: { sensitivity: 1.8, density: 1.25 },
};

/** Estimated “event density” from flux/rms (higher = more transients expected per second) */
function estimateDensity(stats: AudioStats): number {
  const fluxNorm = Math.min(1, (stats.flux.mean + stats.flux.std) / (stats.flux.median + 1e-6));
  const rmsNorm = Math.min(1, stats.rms.mean + stats.rms.std * 0.5);
  return 0.5 + fluxNorm * 0.35 + rmsNorm * 0.35;
}

/**
 * Computes dynamic limits and thresholds from full-track analysis.
 * Call this once after analyzeAudioStats(audio) so onset detection and grouping
 * use parameters adapted to this specific track.
 */
export function computeDynamicSettings(
  stats: AudioStats,
  durationSec: number,
  difficulty: Difficulty,
  baseSettings?: Partial<GenerationSettings> | null
): Partial<GenerationSettings> {
  const mult = difficultyMultipliers[difficulty];
  const density = estimateDensity(stats);

  const minOnsetInterval = (() => {
    const raw = 0.06 + 0.12 / mult.sensitivity + (1 - density) * 0.06;
    return Math.max(0.06, Math.min(0.22, raw));
  })();

  const fluxStd = Math.max(0.005, stats.flux.std);
  const rmsMean = Math.max(0.01, stats.rms.mean);
  const bassThreshold = Math.max(0.12, Math.min(0.65, stats.bass.mean * 0.85)) / mult.sensitivity;
  const midThreshold = Math.max(0.12, Math.min(0.65, stats.mid.mean * 0.85)) / mult.sensitivity;
  const trebleThreshold = Math.max(0.1, Math.min(0.6, stats.treble.mean * 0.85)) / mult.sensitivity;

  const maxTimeGapMs = Math.max(180, Math.min(500, 320 + (1 - density) * 120));
  const minGroupSize = density > 0.7 ? 2 : 2;
  const maxGroupSize = density > 0.75 ? Math.min(6, 4 + Math.floor(density * 2)) : 5;

  return {
    ...(baseSettings ?? {}),
    minOnsetInterval,
    bassThreshold,
    midThreshold,
    trebleThreshold,
    maxTimeGapMs: baseSettings?.maxTimeGapMs ?? maxTimeGapMs,
    minGroupSize: baseSettings?.minGroupSize ?? minGroupSize,
    maxGroupSize: baseSettings?.maxGroupSize ?? maxGroupSize,
  };
}
