const BOUNDS = {
  MIN: 0.05,
  MAX: 0.95,
} as const;

/**
 * Validates if a position is valid for placing a note.
 *
 * Checks two conditions:
 * 1. Position is within valid bounds (5% margin from edges)
 * 2. Position maintains minimum distance from other notes:
 *    - Uses minSpacing for notes in the same group
 *    - Uses minDistanceBetweenGroups for notes in different groups
 *
 * @param x - X coordinate (normalized 0-1)
 * @param y - Y coordinate (normalized 0-1)
 * @param groupId - ID of the group this note belongs to
 * @param usedPositions - Array of already placed positions
 * @param minDistanceBetweenGroups - Minimum distance between notes of different groups
 * @param minSpacing - Minimum distance between notes of the same group
 * @returns true if position is valid, false otherwise
 */
export function isPositionValid(
  x: number,
  y: number,
  groupId: number,
  usedPositions: { x: number; y: number; groupId: number; time: number }[],
  minDistanceBetweenGroups: number,
  minSpacing: number
): boolean {
  const isOutOfBounds =
    x < BOUNDS.MIN || x > BOUNDS.MAX || y < BOUNDS.MIN || y > BOUNDS.MAX;

  if (isOutOfBounds) {
    return false;
  }

  for (const pos of usedPositions) {
    const distance = Math.hypot(x - pos.x, y - pos.y);
    const isSameGroup = pos.groupId === groupId;
    const minDistance = isSameGroup ? minSpacing : minDistanceBetweenGroups;

    if (distance < minDistance) {
      return false;
    }
  }

  return true;
}
