import {
  POINTS_PER_SCORE as ECONOMY_POINTS_PER_SCORE,
  RANK_BONUS_POINTS as ECONOMY_RANK_BONUS_POINTS,
} from './economy';

export const GAME_CONSTANTS = {
  POINTS_PER_SCORE: ECONOMY_POINTS_PER_SCORE,
  MIN_ACCURACY: 0,
  MAX_ACCURACY: 100,
  DEFAULT_PAGE_SIZE: 10,
  MAX_PAGE_SIZE: 100,
  LEADERBOARD_DEFAULT_LIMIT: 10,
  RECENT_RESULTS_LIMIT: 10,
} as const;

export const RANK_BONUS_POINTS = ECONOMY_RANK_BONUS_POINTS;

export const DIFFICULTY_LEVELS = {
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard',
} as const;

export const RANK_THRESHOLDS = {
  'S+': { accuracy: 100, score: 100000 },
  S: { accuracy: 98, score: 90000 },
  A: { accuracy: 95, score: 75000 },
  B: { accuracy: 90, score: 50000 },
  C: { accuracy: 80, score: 25000 },
  D: { accuracy: 70, score: 0 },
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
