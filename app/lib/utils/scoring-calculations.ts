import { Difficulty } from '@/lib/types/game-canvas-types';

// Base point values lookup table
export const BASE_POINTS = {
  perfect: 1000,
  good: 600,
  ok: 300,
  early: 150,
  miss: 0,
} as const;

// Note type multipliers lookup table
export const NOTE_TYPE_MULTIPLIERS = {
  bass: 1.0,
  mid: 1.1,
  treble: 1.2,
  full: 1.3,
} as const;

// Timing windows configuration
export const TIMING_WINDOWS = {
  mobile: {
    perfect: 150,
    good: 300,
    ok: 600,
    appear: 1200,
  },
  desktop: {
    perfect: 400,
    good: 700,
    ok: 900,
    appear: 1200,
  },
} as const;

// Difficulty timing multipliers
export const DIFFICULTY_TIMING_MULTIPLIERS: Record<
  Difficulty,
  { perfect: number; good: number; ok: number; appear: number }
> = {
  easy: { perfect: 1.3, good: 1.2, ok: 1.1, appear: 1.1 },
  medium: { perfect: 1.0, good: 1.0, ok: 1.0, appear: 1.0 },
  hard: { perfect: 0.8, good: 0.85, ok: 0.9, appear: 0.95 },
};

// Special mode configuration
export const SPECIAL_MODE_CONFIG = {
  duration: 10000, // 10 seconds
  pointsMultiplier: 2,
  progressPerHit: {
    perfect: 8,
    good: 4,
    ok: 2,
    early: 0,
    miss: 0,
  },
  consecutiveHitBonus: {
    threshold: 10,
    bonus: 5,
  },
} as const;

// Combo configuration
export const COMBO_CONFIG = {
  hitsPerMultiplierIncrease: 3,
  multiplierIncrement: 0.2,
  outOfSequencePenalty: 0.7, // 30% reduction
} as const;

// Group completion bonus
export const GROUP_COMPLETION_BONUS = 1.5; // 50% bonus

// Out of sequence penalty
export const OUT_OF_SEQUENCE_PENALTY = 0.4; // 60% reduction

export type AccuracyType = 'perfect' | 'good' | 'ok' | 'early' | 'miss';
export type NoteType = 'bass' | 'mid' | 'treble' | 'full';

export interface TimingWindows {
  perfect: number;
  good: number;
  ok: number;
  appear: number;
}

export interface ScoreCalculationInput {
  timeDiff: number;
  noteType: NoteType;
  isOutOfSequence: boolean;
  isGroupComplete: boolean;
  currentCombo: number;
  isSpecialModeActive: boolean;
  timingWindows: TimingWindows;
}

export interface ScoreCalculationResult {
  accuracy: AccuracyType;
  basePoints: number;
  finalPoints: number;
  newCombo: number;
  specialModeProgress: number;
}

// Pure function to get timing windows based on device and difficulty
export function getTimingWindows(
  isMobile: boolean,
  difficulty: Difficulty
): TimingWindows {
  const baseWindows = isMobile ? TIMING_WINDOWS.mobile : TIMING_WINDOWS.desktop;
  const multipliers = DIFFICULTY_TIMING_MULTIPLIERS[difficulty];

  return {
    perfect: Math.round(baseWindows.perfect * multipliers.perfect),
    good: Math.round(baseWindows.good * multipliers.good),
    ok: Math.round(baseWindows.ok * multipliers.ok),
    appear: Math.round(baseWindows.appear * multipliers.appear),
  };
}

// Pure function to determine accuracy based on timing
export function calculateAccuracy(
  timeDiff: number,
  timingWindows: TimingWindows,
  isOutOfSequence: boolean
): AccuracyType {
  const absTimeDiff = Math.abs(timeDiff);

  if (isOutOfSequence) {
    return 'early';
  }

  if (absTimeDiff <= timingWindows.perfect) {
    return 'perfect';
  } else if (absTimeDiff <= timingWindows.good) {
    return 'good';
  } else if (absTimeDiff <= timingWindows.ok) {
    return 'ok';
  }

  return 'early';
}

// Pure function to get base points for accuracy
export function getBasePoints(
  accuracy: AccuracyType,
  isOutOfSequence: boolean
): number {
  const basePoints = BASE_POINTS[accuracy];

  if (isOutOfSequence) {
    return Math.floor(basePoints * OUT_OF_SEQUENCE_PENALTY);
  }

  return basePoints;
}

// Pure function to apply note type multiplier
export function applyNoteTypeMultiplier(
  points: number,
  noteType: NoteType
): number {
  const multiplier = NOTE_TYPE_MULTIPLIERS[noteType];
  return Math.floor(points * multiplier);
}

// Pure function to calculate combo multiplier
export function calculateComboMultiplier(combo: number): number {
  return (
    1 +
    Math.floor(combo / COMBO_CONFIG.hitsPerMultiplierIncrease) *
      COMBO_CONFIG.multiplierIncrement
  );
}

// Pure function to apply combo multiplier
export function applyComboMultiplier(points: number, combo: number): number {
  const multiplier = calculateComboMultiplier(combo);
  return Math.floor(points * multiplier);
}

// Pure function to apply special mode bonus
export function applySpecialModeBonus(
  points: number,
  isActive: boolean
): number {
  if (!isActive) return points;
  return points * SPECIAL_MODE_CONFIG.pointsMultiplier;
}

// Pure function to apply group completion bonus
export function applyGroupCompletionBonus(
  points: number,
  isGroupComplete: boolean
): number {
  if (!isGroupComplete) return points;
  return Math.floor(points * GROUP_COMPLETION_BONUS);
}

// Pure function to update combo
export function updateCombo(
  currentCombo: number,
  accuracy: AccuracyType,
  isOutOfSequence: boolean
): number {
  const isSuccessfulHit = ['perfect', 'good', 'ok', 'early'].includes(accuracy);

  if (!isSuccessfulHit) {
    return 0;
  }

  if (isOutOfSequence) {
    return Math.floor(currentCombo * COMBO_CONFIG.outOfSequencePenalty);
  }

  return currentCombo + 1;
}

// Pure function to calculate special mode progress
export function calculateSpecialModeProgress(
  currentProgress: number,
  accuracy: AccuracyType,
  consecutiveHits: number,
  isSpecialModeActive: boolean
): { progress: number; consecutiveHits: number } {
  if (isSpecialModeActive) {
    return { progress: currentProgress, consecutiveHits };
  }

  let newProgress = currentProgress;
  let newConsecutiveHits = consecutiveHits;

  const progressGain = SPECIAL_MODE_CONFIG.progressPerHit[accuracy];

  if (progressGain > 0) {
    newConsecutiveHits++;
    newProgress = Math.min(100, newProgress + progressGain);
  } else {
    newConsecutiveHits = 0;
  }

  // Bonus for consecutive hits
  if (newConsecutiveHits >= SPECIAL_MODE_CONFIG.consecutiveHitBonus.threshold) {
    newProgress = Math.min(
      100,
      newProgress + SPECIAL_MODE_CONFIG.consecutiveHitBonus.bonus
    );
    newConsecutiveHits = 0;
  }

  return { progress: newProgress, consecutiveHits: newConsecutiveHits };
}

// Main scoring calculation function - combines all pure functions
export function calculateScore(
  input: ScoreCalculationInput
): ScoreCalculationResult {
  const {
    timeDiff,
    noteType,
    isOutOfSequence,
    isGroupComplete,
    currentCombo,
    isSpecialModeActive,
    timingWindows,
  } = input;

  // Step 1: Determine accuracy
  const accuracy = calculateAccuracy(timeDiff, timingWindows, isOutOfSequence);

  // Step 2: Get base points
  const basePoints = getBasePoints(accuracy, isOutOfSequence);

  // Step 3: Apply note type multiplier
  let points = applyNoteTypeMultiplier(basePoints, noteType);

  // Step 4: Apply special mode bonus
  points = applySpecialModeBonus(points, isSpecialModeActive);

  // Step 5: Update combo
  const newCombo = updateCombo(currentCombo, accuracy, isOutOfSequence);

  // Step 6: Apply combo multiplier
  points = applyComboMultiplier(points, newCombo);

  // Step 7: Apply group completion bonus
  const finalPoints = applyGroupCompletionBonus(points, isGroupComplete);

  // Step 8: Calculate special mode progress (simplified - full calculation needs consecutive hits tracking)
  const specialModeProgress = SPECIAL_MODE_CONFIG.progressPerHit[accuracy];

  return {
    accuracy,
    basePoints,
    finalPoints,
    newCombo,
    specialModeProgress,
  };
}

// Utility function to calculate final game stats
export interface GameStats {
  score: number;
  accuracy: number;
  maxCombo: number;
  hitStats: Record<AccuracyType, number>;
  totalNotes: number;
  specialModeActivations: number;
}

export function calculateFinalAccuracy(
  totalHits: number,
  totalAttempts: number
): number {
  if (totalAttempts === 0) return 100;
  return (totalHits / totalAttempts) * 100;
}

export function calculateGrade(accuracy: number): string {
  if (accuracy >= 95) return 'S';
  if (accuracy >= 90) return 'A';
  if (accuracy >= 80) return 'B';
  if (accuracy >= 70) return 'C';
  if (accuracy >= 60) return 'D';
  return 'F';
}

// Calculate weighted score based on hit distribution
export function calculateWeightedScore(
  hitStats: Record<AccuracyType, number>
): number {
  const weights = {
    perfect: 1.0,
    good: 0.8,
    ok: 0.5,
    early: 0.3,
    miss: 0,
  };

  let totalWeight = 0;
  let totalNotes = 0;

  for (const [accuracy, count] of Object.entries(hitStats)) {
    totalWeight += weights[accuracy as AccuracyType] * count;
    totalNotes += count;
  }

  if (totalNotes === 0) return 0;
  return (totalWeight / totalNotes) * 100;
}

// Calculate performance rating (0-100 scale)
export function calculatePerformanceRating(
  accuracy: number,
  maxCombo: number,
  totalNotes: number,
  specialModeActivations: number
): number {
  const accuracyWeight = 0.5;
  const comboWeight = 0.3;
  const specialModeWeight = 0.2;

  const accuracyScore = accuracy;
  const comboScore = totalNotes > 0 ? (maxCombo / totalNotes) * 100 : 0;
  const specialModeScore = Math.min(specialModeActivations * 25, 100);

  return (
    accuracyScore * accuracyWeight +
    comboScore * comboWeight +
    specialModeScore * specialModeWeight
  );
}
