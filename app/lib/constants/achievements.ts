export const ACHIEVEMENT_CONSTANTS = {
  ACCURACY_THRESHOLD: 80,
  CONSECUTIVE_WIN_BONUS: 10,
  POINT_MULTIPLIER: 0.001,
  HIGH_ACCURACY_THRESHOLD: 95,
  PERFECT_ACCURACY: 100,
  MIN_COMBO_FOR_ACHIEVEMENT: 50,
} as const;

export const ACHIEVEMENT_CATEGORIES = {
  SCORE: 'score',
  ACCURACY: 'accuracy',
  COMBO: 'combo',
  GAMES: 'games',
  TIME: 'time',
  SEASONAL: 'seasonal',
  SPECIAL: 'special',
  MUSIC_SPECIFIC: 'music_specific',
  DAILY_CHALLENGE: 'daily_challenge',
  SEASON_CHALLENGE: 'season_challenge',
} as const;

export const ACHIEVEMENT_RARITY = {
  COMMON: 'common',
  RARE: 'rare',
  EPIC: 'epic',
  LEGENDARY: 'legendary',
} as const;
