export const MIN_DISTANCE_WITHIN_GROUP = 0.12;

export function isPositionValid(
  x: number,
  y: number,
  groupId: number,
  usedPositions: { x: number; y: number; groupId: number; time: number }[],
  minDistanceBetweenGroups: number
): boolean {
  if (x < 0.05 || x > 0.95 || y < 0.05 || y > 0.95) {
    return false;
  }

  for (const pos of usedPositions) {
    const distance = Math.hypot(x - pos.x, y - pos.y);
    const minDistance =
      pos.groupId === groupId
        ? MIN_DISTANCE_WITHIN_GROUP
        : minDistanceBetweenGroups;

    if (distance < minDistance) {
      return false;
    }
  }

  return true;
}
