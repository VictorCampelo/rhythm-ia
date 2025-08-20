import { ClickablePoint } from '@/lib/types/game-canvas-types';

interface Point2D {
  x: number;
  y: number;
}

export function improvePointPositions(
  groups: ClickablePoint[][],
  canvasWidth: number = 1,
  canvasHeight: number = 1,
  minDistance: number = 0.08
): ClickablePoint[][] {
  const allPoints: (ClickablePoint & {
    groupIndex: number;
    pointIndex: number;
  })[] = [];

  groups.forEach((group, groupIndex) => {
    group.forEach((point, pointIndex) => {
      allPoints.push({ ...point, groupIndex, pointIndex });
    });
  });

  allPoints.sort((a, b) => a.time - b.time);

  const margin = 0.1;
  const usableWidth = canvasWidth - 2 * margin;
  const usableHeight = canvasHeight - 2 * margin;

  const occupiedPositions: Point2D[] = [];

  for (const point of allPoints) {
    const newPosition = findBestPosition(
      { x: point.x, y: point.y },
      occupiedPositions,
      minDistance,
      margin,
      usableWidth,
      usableHeight
    );

    point.x = newPosition.x;
    point.y = newPosition.y;
    occupiedPositions.push(newPosition);
  }

  const improvedGroups: ClickablePoint[][] = groups.map(() => []);

  for (const point of allPoints) {
    const { groupIndex, pointIndex, ...cleanPoint } = point;
    improvedGroups[groupIndex][pointIndex] = cleanPoint;
  }

  return improvedGroups.filter(group => group.length > 0);
}

function findBestPosition(
  preferredPos: Point2D,
  occupiedPositions: Point2D[],
  minDistance: number,
  margin: number,
  usableWidth: number,
  usableHeight: number
): Point2D {
  if (
    isPositionValid(
      preferredPos,
      occupiedPositions,
      minDistance,
      margin,
      usableWidth,
      usableHeight
    )
  ) {
    return preferredPos;
  }

  const searchRadius = minDistance;
  const maxSearchRadius = Math.min(usableWidth, usableHeight) * 0.3;
  const angleStep = Math.PI / 8; // 16 directions

  for (
    let radius = searchRadius;
    radius <= maxSearchRadius;
    radius += minDistance * 0.5
  ) {
    for (let angle = 0; angle < Math.PI * 2; angle += angleStep) {
      const candidate = {
        x: preferredPos.x + Math.cos(angle) * radius,
        y: preferredPos.y + Math.sin(angle) * radius,
      };

      if (
        isPositionValid(
          candidate,
          occupiedPositions,
          minDistance,
          margin,
          usableWidth,
          usableHeight
        )
      ) {
        return candidate;
      }
    }
  }

  return findRandomValidPosition(
    occupiedPositions,
    minDistance,
    margin,
    usableWidth,
    usableHeight
  );
}

function isPositionValid(
  pos: Point2D,
  occupiedPositions: Point2D[],
  minDistance: number,
  margin: number,
  usableWidth: number,
  usableHeight: number
): boolean {
  if (
    pos.x < margin ||
    pos.x > margin + usableWidth ||
    pos.y < margin ||
    pos.y > margin + usableHeight
  ) {
    return false;
  }

  for (const occupied of occupiedPositions) {
    const distance = Math.sqrt(
      (pos.x - occupied.x) ** 2 + (pos.y - occupied.y) ** 2
    );
    if (distance < minDistance) {
      return false;
    }
  }

  return true;
}

function findRandomValidPosition(
  occupiedPositions: Point2D[],
  minDistance: number,
  margin: number,
  usableWidth: number,
  usableHeight: number,
  maxAttempts: number = 100
): Point2D {
  for (let i = 0; i < maxAttempts; i++) {
    const candidate = {
      x: margin + Math.random() * usableWidth,
      y: margin + Math.random() * usableHeight,
    };

    if (
      isPositionValid(
        candidate,
        occupiedPositions,
        minDistance,
        margin,
        usableWidth,
        usableHeight
      )
    ) {
      return candidate;
    }
  }

  return {
    x: margin + Math.random() * usableWidth,
    y: margin + Math.random() * usableHeight,
  };
}
