/**
 * Shared rank calculation utility.
 * Single source of truth for score/accuracy → game rank mapping.
 */

export interface RankInfo {
  rank: string;
  color: string;
  bgColor: string;
}

/** Thresholds are intentionally strict: both score AND accuracy must qualify. */
export const RANK_THRESHOLDS = [
  {
    rank: 'S+',
    minAccuracy: 100,
    minScore: 100000,
    color: 'text-yellow-400',
    bgColor: 'bg-gradient-to-br from-yellow-500/30 to-yellow-600/30',
  },
  {
    rank: 'S',
    minAccuracy: 98,
    minScore: 90000,
    color: 'text-yellow-400',
    bgColor: 'bg-gradient-to-br from-yellow-500/20 to-yellow-600/20',
  },
  {
    rank: 'A',
    minAccuracy: 95,
    minScore: 75000,
    color: 'text-green-400',
    bgColor: 'bg-gradient-to-br from-green-500/20 to-green-600/20',
  },
  {
    rank: 'B',
    minAccuracy: 90,
    minScore: 50000,
    color: 'text-blue-400',
    bgColor: 'bg-gradient-to-br from-blue-500/20 to-blue-600/20',
  },
  {
    rank: 'C',
    minAccuracy: 80,
    minScore: 25000,
    color: 'text-orange-400',
    bgColor: 'bg-gradient-to-br from-orange-500/20 to-orange-600/20',
  },
  {
    rank: 'D',
    minAccuracy: 70,
    minScore: 0,
    color: 'text-purple-400',
    bgColor: 'bg-gradient-to-br from-purple-500/20 to-purple-600/20',
  },
] as const;

export function getRankInfo(score: number, accuracy: number): RankInfo {
  for (const threshold of RANK_THRESHOLDS) {
    if (accuracy >= threshold.minAccuracy && score >= threshold.minScore) {
      return {
        rank: threshold.rank,
        color: threshold.color,
        bgColor: threshold.bgColor,
      };
    }
  }
  // E rank — below all thresholds
  return {
    rank: 'E',
    color: 'text-red-500',
    bgColor: 'bg-gradient-to-br from-red-500/20 to-red-600/20',
  };
}

/** Convenience alias for backwards-compatibility with `getRank(score, accuracy)` call sites. */
export const getRank = getRankInfo;
