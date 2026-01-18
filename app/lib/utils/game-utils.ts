import { RANK_THRESHOLDS } from '../constants/game';

/**
 * Calculates the rank based on score and accuracy.
 */
export function calculateRank(score: number, accuracy: number): string {
  if (
    accuracy >= RANK_THRESHOLDS['S+'].accuracy &&
    score >= RANK_THRESHOLDS['S+'].score
  )
    return 'S+';
  if (
    accuracy >= RANK_THRESHOLDS['S'].accuracy &&
    score >= RANK_THRESHOLDS['S'].score
  )
    return 'S';
  if (
    accuracy >= RANK_THRESHOLDS['A'].accuracy &&
    score >= RANK_THRESHOLDS['A'].score
  )
    return 'A';
  if (
    accuracy >= RANK_THRESHOLDS['B'].accuracy &&
    score >= RANK_THRESHOLDS['B'].score
  )
    return 'B';
  if (
    accuracy >= RANK_THRESHOLDS['C'].accuracy &&
    score >= RANK_THRESHOLDS['C'].score
  )
    return 'C';
  if (accuracy >= RANK_THRESHOLDS['D'].accuracy) return 'D';
  return 'E';
}

/**
 * Checks if an achieved rank meets the required rank index.
 * Rank order: E, D, C, B, A, S, S+
 */
export function checkRankRequirement(
  achievedRank: string,
  requiredRankIndex: number | string
): boolean {
  const rankOrder = ['E', 'D', 'C', 'B', 'A', 'S', 'S+'];
  const achievedIndex = rankOrder.indexOf(achievedRank);
  const requiredIndex =
    typeof requiredRankIndex === 'string'
      ? Number.parseInt(requiredRankIndex)
      : requiredRankIndex;
  return achievedIndex >= requiredIndex;
}
