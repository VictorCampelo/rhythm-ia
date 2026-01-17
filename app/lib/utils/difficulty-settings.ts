import { Difficulty, GenerationSettings } from '@/lib/types/game-canvas-types';

const difficultyMultipliers: Record<
  Difficulty,
  Partial<Record<keyof GenerationSettings, number>>
> = {
  easy: {
    minGroupSize: 0.7,
    maxGroupSize: 0.7,
    maxTimeGapMs: 1.6,
    minSpacing: 1.2,
    groupSpacing: 1.1,
    minDist: 1.1,
    angleMinDegrees: 1.5,
    flowStrength: 0.8,
  },
  medium: {},
  hard: {
    minGroupSize: 1.3,
    maxGroupSize: 1.3,
    maxTimeGapMs: 0.7,
    minSpacing: 0.8,
    groupSpacing: 0.9,
    minDist: 0.9,
    angleMinDegrees: 0.8,
    flowStrength: 1.2,
  },
};

export function applyDifficultyToSettings(
  baseSettings: GenerationSettings,
  difficulty: Difficulty
): GenerationSettings {
  const multipliers = difficultyMultipliers[difficulty] || {};
  const newSettings: GenerationSettings = { ...baseSettings };

  for (const key in multipliers) {
    const settingKey = key as keyof GenerationSettings;
    const multiplier = multipliers[settingKey];
    if (multiplier !== undefined) {
      newSettings[settingKey] =
        Math.round(baseSettings[settingKey] * multiplier * 100) / 100;
    }
  }

  return newSettings;
}
