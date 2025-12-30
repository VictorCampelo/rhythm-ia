export const GAME_CONSTANTS = {
  POINTS_PER_SCORE: 1000,
  MIN_ACCURACY: 0,
  MAX_ACCURACY: 100,
  DEFAULT_PAGE_SIZE: 10,
  MAX_PAGE_SIZE: 100,
  LEADERBOARD_DEFAULT_LIMIT: 10,
  RECENT_RESULTS_LIMIT: 10,
} as const;

export const DIFFICULTY_LEVELS = {
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard',
} as const;

export const RANK_THRESHOLDS = {
  S: 95,
  A: 85,
  B: 75,
  C: 65,
  D: 50,
} as const;

export const LEADERBOARD_PERIODS = {
  DAILY: 'daily',
  WEEKLY: 'weekly',
  MONTHLY: 'monthly',
  YEARLY: 'yearly',
  ALL_TIME: 'all_time',
} as const;

export const PLATFORM_TYPES = {
  ALL: 'all',
  WEB: 'web',
  MOBILE: 'mobile',
} as const;
