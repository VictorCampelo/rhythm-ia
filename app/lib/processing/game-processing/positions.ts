import { GenerationSettings, OnsetData } from '@/lib/types/game-canvas-types';
import { GlobalPositionManager } from './position-manager';

const MAX_TRIES = 150;
const PI2 = Math.PI * 2;
const DEG2RAD = Math.PI / 180;
const ANGLE_RANDOM = Math.PI / 8;
const DIST_MIN_SCALE = 0.7;
const DIST_RANDOM_SCALE = 0.02;
const OPTIMIZE_ITERS = 15;
const OPTIMIZE_STEP = 0.012;
const TIME_SCALE = 1000;
const SEGMENT_INTERSECT_LOOKBACK = 8;
const GROUP_INTERSECTION_CHECK = true;
const TIME_SPACING_MULTIPLIER = 0.9;
const MIN_TIME_DISTANCE = 0.06;
const MAX_TIME_DISTANCE = 0.18;
const HUMAN_READABLE_ANGLE = Math.PI / 3;
const FLOW_CONTINUITY = 0.8;

type Point = { x: number; y: number };
type ShapeType =
  | 'line'
  | 'circle'
  | 'triangle'
  | 'square'
  | 'pentagon'
  | 'zigzag'
  | 'spiral'
  | 'cluster'
  | 'v-shape';

function angleCosine(a: Point, b: Point, c: Point): number {
  const v1x = a.x - b.x,
    v1y = a.y - b.y;
  const v2x = c.x - b.x,
    v2y = c.y - b.y;
  const mag1 = Math.hypot(v1x, v1y);
  const mag2 = Math.hypot(v2x, v2y);
  if (mag1 === 0 || mag2 === 0) return 1;
  return (v1x * v2x + v1y * v2y) / (mag1 * mag2);
}

function isAnglePlayable(
  a: Point,
  b: Point,
  c: Point,
  angleMinDegrees: number
): boolean {
  const cosine = angleCosine(a, b, c);
  const minAngleThreshold = Math.cos(angleMinDegrees * DEG2RAD);
  const humanAngleThreshold = Math.cos(HUMAN_READABLE_ANGLE);

  return cosine <= Math.min(minAngleThreshold, humanAngleThreshold);
}

function getOrientation(p: Point, q: Point, r: Point): number {
  const val = (q.y - p.y) * (r.x - q.x) - (q.x - p.x) * (r.y - q.y);
  if (Math.abs(val) < 1e-10) return 0;
  return val > 0 ? 1 : 2;
}

function onSegment(p: Point, q: Point, r: Point): boolean {
  return (
    q.x <= Math.max(p.x, r.x) &&
    q.x >= Math.min(p.x, r.x) &&
    q.y <= Math.max(p.y, r.y) &&
    q.y >= Math.min(p.y, r.y)
  );
}

function segmentsIntersect(
  p1: Point,
  q1: Point,
  p2: Point,
  q2: Point
): boolean {
  const o1 = getOrientation(p1, q1, p2);
  const o2 = getOrientation(p1, q1, q2);
  const o3 = getOrientation(p2, q2, p1);
  const o4 = getOrientation(p2, q2, q1);
  if (o1 !== o2 && o3 !== o4) return true;
  if (o1 === 0 && onSegment(p1, p2, q1)) return true;
  if (o2 === 0 && onSegment(p1, q2, q1)) return true;
  if (o3 === 0 && onSegment(p2, p1, q2)) return true;
  if (o4 === 0 && onSegment(p2, q1, q2)) return true;
  return false;
}

function groupAngleOk(
  positions: Point[],
  next: Point,
  groupAngleCosineThreshold: number
): boolean {
  const n = positions.length;
  if (n < 2) return true;
  const start = positions[0];
  const end = positions[n - 1];
  const groupVec = { x: end.x - start.x, y: end.y - start.y };
  const nextVec = { x: next.x - end.x, y: next.y - end.y };
  const magG = Math.hypot(groupVec.x, groupVec.y);
  const magN = Math.hypot(nextVec.x, nextVec.y);
  if (magG === 0 || magN === 0) return true;
  const dot = groupVec.x * nextVec.x + groupVec.y * nextVec.y;
  return dot / (magG * magN) > groupAngleCosineThreshold;
}

function optimize(
  pos: Point,
  others: Point[],
  minDist: number,
  spread: number
): Point {
  const p = { ...pos };
  for (let i = 0; i < OPTIMIZE_ITERS; i++) {
    let gx = 0,
      gy = 0;
    for (const o of others) {
      const dx = p.x - o.x,
        dy = p.y - o.y;
      const d = Math.hypot(dx, dy);
      if (d > 0 && d < minDist * spread) {
        const force = (minDist * spread - d) / (minDist * spread);
        gx += (dx / d) * force;
        gy += (dy / d) * force;
      }
    }
    p.x += OPTIMIZE_STEP * gx;
    p.y += OPTIMIZE_STEP * gy;
  }
  return p;
}

function getHumanReadableShape(
  groupSize: number,
  rng: () => number
): ShapeType {
  if (groupSize <= 2) return 'line';
  if (groupSize === 3) return 'triangle';
  if (groupSize === 4) return rng() < 0.7 ? 'line' : 'square';
  if (groupSize === 5) return rng() < 0.6 ? 'line' : 'pentagon';

  return rng() < 0.8 ? 'line' : 'circle';
}

function getShapeForGroup(groupSize: number, rng: () => number): ShapeType {
  return getHumanReadableShape(groupSize, rng);
}

function generateGeometricPositions(
  group: OnsetData[],
  center: Point,
  radius: number,
  rng: () => number
): Point[] {
  const positions: Point[] = [];
  const shape = getHumanReadableShape(group.length, rng);
  const baseRadius = radius * (0.6 + rng() * 0.05);

  switch (shape) {
    case 'line':
      const lineAngle = Math.floor(rng() * 8) * (Math.PI / 4);
      const spacing = Math.max(
        0.06,
        (baseRadius * 0.4) / Math.max(1, group.length - 1)
      );

      for (let i = 0; i < group.length; i++) {
        const t = group.length > 1 ? i / (group.length - 1) : 0.5;
        const dist = (t - 0.5) * spacing * (group.length - 1);

        positions.push({
          x: center.x + Math.cos(lineAngle) * dist,
          y: center.y + Math.sin(lineAngle) * dist,
        });
      }
      break;

    case 'circle':
      const startAngle = rng() * PI2;
      const r = baseRadius * 0.8;

      for (let i = 0; i < group.length; i++) {
        const angle = startAngle + (i / group.length) * PI2;
        positions.push({
          x: center.x + Math.cos(angle) * r,
          y: center.y + Math.sin(angle) * r,
        });
      }
      break;

    case 'triangle':
      const triAngle = Math.floor(rng() * 4) * (Math.PI / 2);
      const triRadius = baseRadius * 0.7;

      for (let i = 0; i < 3; i++) {
        const angle = triAngle + (i / 3) * PI2;
        positions.push({
          x: center.x + Math.cos(angle) * triRadius,
          y: center.y + Math.sin(angle) * triRadius,
        });
      }
      break;

    case 'square':
      const sqAngle = Math.floor(rng() * 4) * (Math.PI / 2);
      const halfSide = baseRadius * 0.6;
      const points = [
        { x: -halfSide, y: -halfSide },
        { x: halfSide, y: -halfSide },
        { x: halfSide, y: halfSide },
        { x: -halfSide, y: halfSide },
      ];

      for (let i = 0; i < 4; i++) {
        const p = points[i];
        const rotatedX = p.x * Math.cos(sqAngle) - p.y * Math.sin(sqAngle);
        const rotatedY = p.x * Math.sin(sqAngle) + p.y * Math.cos(sqAngle);
        positions.push({ x: center.x + rotatedX, y: center.y + rotatedY });
      }
      break;

    case 'pentagon':
      const penAngle = rng() * PI2;
      for (let i = 0; i < 5; i++) {
        const angle = penAngle + (i / 5) * PI2;
        positions.push({
          x: center.x + Math.cos(angle) * baseRadius,
          y: center.y + Math.sin(angle) * baseRadius,
        });
      }
      break;

    case 'zigzag':
      const zzAngle = rng() * PI2;
      const step = baseRadius / Math.max(1, group.length - 1);
      for (let i = 0; i < group.length; i++) {
        const x = (i - (group.length - 1) / 2) * step;
        const y = (i % 2 === 0 ? -1 : 1) * baseRadius * 0.3;
        const rotX = x * Math.cos(zzAngle) - y * Math.sin(zzAngle);
        const rotY = x * Math.sin(zzAngle) + y * Math.cos(zzAngle);
        positions.push({ x: center.x + rotX, y: center.y + rotY });
      }
      break;

    case 'spiral':
      const spiralStart = rng() * PI2;
      const spiralTightness = 2 + rng() * 2;
      for (let i = 0; i < group.length; i++) {
        const t = i / Math.max(1, group.length - 1);
        const spiralRadius = baseRadius * t * 0.8;
        const angle = spiralStart + t * spiralTightness * Math.PI;
        positions.push({
          x: center.x + Math.cos(angle) * spiralRadius,
          y: center.y + Math.sin(angle) * spiralRadius,
        });
      }
      break;

    case 'cluster': // More organized cluster
      for (let i = 0; i < group.length; i++) {
        const angle = (i / group.length) * PI2;
        const r =
          baseRadius * 0.5 * Math.sqrt(i / Math.max(1, group.length - 1));
        positions.push({
          x: center.x + Math.cos(angle) * r,
          y: center.y + Math.sin(angle) * r,
        });
      }
      break;

    case 'v-shape':
      const vAngle = rng() * PI2;
      const armAngle = Math.PI / 4;
      const armLength = baseRadius * 1.2;
      for (let i = 0; i < group.length; i++) {
        const side = i % 2 === 0 ? 1 : -1;
        const dist = Math.ceil(i / 2) / Math.ceil(group.length / 2);
        const angle = vAngle + (side * armAngle) / 2;
        positions.push({
          x: center.x + Math.cos(angle) * armLength * dist,
          y: center.y + Math.sin(angle) * armLength * dist,
        });
      }
      break;

    default:
      for (let i = 0; i < group.length; i++) {
        const angle = (i / group.length) * PI2;
        positions.push({
          x: center.x + Math.cos(angle) * baseRadius * 0.8,
          y: center.y + Math.sin(angle) * baseRadius * 0.8,
        });
      }
  }

  return positions.slice(0, group.length);
}

function adjustPositionsByTime(
  positions: Point[],
  group: OnsetData[],
  settings: GenerationSettings
): Point[] {
  if (positions.length <= 1 || group.length <= 1) return positions;

  const { minDist } = settings;
  const adjusted: Point[] = [positions[0]];

  let totalTimeDiff = 0;
  for (let i = 1; i < group.length; i++) {
    totalTimeDiff += group[i].time - group[i - 1].time;
  }
  const averageTimeDiff = totalTimeDiff / (group.length - 1);
  const isRapidSequence = averageTimeDiff < 0.15;

  if (averageTimeDiff === 0) return positions;

  for (let i = 1; i < positions.length; i++) {
    const prevPos = adjusted[i - 1];
    const timeDiff = group[i].time - group[i - 1].time;

    let direction: Point;
    if (i === 1) {
      direction = {
        x: positions[i].x - positions[i - 1].x,
        y: positions[i].y - positions[i - 1].y,
      };
    } else {
      const lastDirection = {
        x: adjusted[i - 1].x - adjusted[i - 2].x,
        y: adjusted[i - 1].y - adjusted[i - 2].y,
      };
      const geometricDirection = {
        x: positions[i].x - positions[i - 1].x,
        y: positions[i].y - positions[i - 1].y,
      };

      direction = {
        x:
          lastDirection.x * FLOW_CONTINUITY +
          geometricDirection.x * (1 - FLOW_CONTINUITY),
        y:
          lastDirection.y * FLOW_CONTINUITY +
          geometricDirection.y * (1 - FLOW_CONTINUITY),
      };
    }

    const magnitude = Math.hypot(direction.x, direction.y);
    const unitX = magnitude > 0 ? direction.x / magnitude : 0;
    const unitY = magnitude > 0 ? direction.y / magnitude : 0;

    let baseDistance = minDist * TIME_SPACING_MULTIPLIER;

    if (isRapidSequence) {
      baseDistance *= 0.8;
    } else if (timeDiff > 0.3) {
      baseDistance *= 1.2;
    }

    const normalizedTimeDiff = Math.min(
      1.5,
      Math.max(0.5, timeDiff / averageTimeDiff)
    );
    const distance = Math.min(
      Math.max(baseDistance * normalizedTimeDiff, MIN_TIME_DISTANCE),
      MAX_TIME_DISTANCE
    );

    let newX = prevPos.x + unitX * distance;
    let newY = prevPos.y + unitY * distance;

    if (magnitude === 0) {
      const centerAngle = Math.atan2(prevPos.y - 0.5, prevPos.x - 0.5);
      const perpAngle = centerAngle + Math.PI / 2;
      newX = prevPos.x + Math.cos(perpAngle) * distance;
      newY = prevPos.y + Math.sin(perpAngle) * distance;
    }

    adjusted.push({ x: newX, y: newY });
  }

  return adjusted;
}

function nextPosition(
  positions: Point[],
  radius: number,
  rng: () => number
): Point {
  const prev = positions[positions.length - 1];
  let angle = rng() * PI2;
  if (positions.length > 1) {
    const p1 = positions[positions.length - 2];
    const p2 = prev;
    const lastAngle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
    angle = lastAngle + (rng() - 0.5) * ANGLE_RANDOM;
  }
  const dist = radius * (DIST_MIN_SCALE + rng() * DIST_RANDOM_SCALE);
  return {
    x: prev.x + Math.cos(angle) * dist,
    y: prev.y + Math.sin(angle) * dist,
  };
}

export const generatePositions = (
  group: OnsetData[],
  margin: number,
  global: GlobalPositionManager,
  isMobile: boolean,
  rng: () => number,
  settings: GenerationSettings,
  nextGroups: OnsetData[][] = []
) => {
  const { minDist, radius, angleMinDegrees, groupAngleCosineThreshold } =
    settings;

  if (nextGroups.length > 0) {
    const obstacles = nextGroups.slice(0, 3).map(nextGroup => {
      const centerTime = nextGroup[0].time * TIME_SCALE;
      const center = global.find(centerTime, minDist);
      const groupRadius = radius * 1.5 * (1 + Math.log1p(nextGroup.length / 3));
      return { ...center, radius: groupRadius };
    });
    global.addTemporaryObstacles(obstacles);
  }

  const centerTime = group[0].time * TIME_SCALE;
  const center = global.find(centerTime, minDist);

  let geometricPositions = generateGeometricPositions(
    group,
    center,
    radius,
    rng
  );
  geometricPositions = adjustPositionsByTime(
    geometricPositions,
    group,
    settings
  );

  const positions: Point[] = [];

  for (let i = 0; i < group.length; i++) {
    const time = group[i].time * TIME_SCALE;
    let pos = geometricPositions[i];
    let valid = false;
    let tries = 0;
    const spread = 1.0 + group[i].strength * 0.1;

    while (!valid && tries < MAX_TRIES) {
      tries++;
      if (!pos || !isFinite(pos.x) || !isFinite(pos.y)) {
        if (i === 0) {
          pos = global.find(time);
        } else {
          pos = nextPosition(positions, radius, rng);
        }
      }

      pos = optimize(pos, positions, minDist, spread);
      valid = global.valid(pos.x, pos.y, time);

      if (valid && i > 0) {
        for (let j = 0; j < positions.length; j++) {
          const distance = Math.hypot(
            pos.x - positions[j].x,
            pos.y - positions[j].y
          );
          if (distance < minDist) {
            valid = false;
            break;
          }
        }
      }

      if (valid && i > 0) {
        if (i >= 2) {
          const angle = isAnglePlayable(
            positions[i - 2],
            positions[i - 1],
            pos,
            angleMinDegrees
          );
          if (!angle) valid = false;
        }

        if (valid && i >= 1) {
          const flowAngle = groupAngleOk(
            positions,
            pos,
            groupAngleCosineThreshold * 0.8
          );
          if (!flowAngle) valid = false;
        }

        if (valid && i >= 2) {
          const prevDistance = Math.hypot(
            positions[i - 1].x - positions[i - 2].x,
            positions[i - 1].y - positions[i - 2].y
          );
          const currentDistance = Math.hypot(
            pos.x - positions[i - 1].x,
            pos.y - positions[i - 1].y
          );

          if (Math.abs(currentDistance - prevDistance) > prevDistance * 0.5) {
            valid = false;
          }
        }
      }

      if (!valid) {
        if (i > 0) {
          const lastPos = positions[i - 1];
          const moveDistance = minDist * (0.3 + tries * 0.02);
          let angle: number;

          if (i >= 2) {
            const prevAngle = Math.atan2(
              lastPos.y - positions[i - 2].y,
              lastPos.x - positions[i - 2].x
            );
            angle = prevAngle + (rng() - 0.5) * (Math.PI / 4);
          } else {
            angle =
              Math.atan2(lastPos.y - 0.5, lastPos.x - 0.5) +
              (rng() - 0.5) * Math.PI;
          }

          pos = {
            x: lastPos.x + Math.cos(angle) * moveDistance,
            y: lastPos.y + Math.sin(angle) * moveDistance,
          };
        } else {
          const moveDistance = minDist * (0.2 + rng() * 0.3);
          const angle = rng() * 2 * Math.PI;
          pos = {
            x: pos.x + Math.cos(angle) * moveDistance,
            y: pos.y + Math.sin(angle) * moveDistance,
          };
        }
      }
    }

    let finalPos = pos;
    if (!finalPos || !valid) finalPos = global.find(time, minDist);
    if (!finalPos || !isFinite(finalPos.x) || !isFinite(finalPos.y))
      finalPos = { x: 0.8, y: 0.8 };

    positions.push(finalPos);
    global.register(finalPos.x, finalPos.y, time);
  }

  global.clearTemporaryObstacles();
  return positions;
};
