import { GenerationSettings, OnsetData } from '@/lib/types/game-canvas-types';
import { GlobalPositionManager } from './position-manager';

const MAX_TRIES = 250;
const PI2 = Math.PI * 2;
const DEG2RAD = Math.PI / 180;
const ANGLE_RANDOM = Math.PI / 3.5;
const DIST_MIN_SCALE = 0.4;
const DIST_RANDOM_SCALE = 0.1;
const OPTIMIZE_ITERS = 15;
const OPTIMIZE_STEP = 0.01;
const TIME_SCALE = 1000;
const SEGMENT_INTERSECT_LOOKBACK = 10;
const GROUP_INTERSECTION_CHECK = true;
const TIME_DISTANCE_SCALE = 0.00015;

type Point = { x: number; y: number };
type ShapeType =
  | 'line'
  | 'circle'
  | 'triangle'
  | 'square'
  | 'zigzag'
  | 'spiral';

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
  return angleCosine(a, b, c) <= Math.cos(angleMinDegrees * DEG2RAD);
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

function getShapeForGroup(groupSize: number, rng: () => number): ShapeType {
  if (groupSize <= 2) return 'line';
  if (groupSize === 3) return 'triangle';
  if (groupSize === 4) return rng() < 0.5 ? 'square' : 'zigzag';

  const shapes: ShapeType[] = ['circle', 'spiral', 'zigzag'];
  return shapes[Math.floor(rng() * shapes.length)];
}

function generateGeometricPositions(
  group: OnsetData[],
  center: Point,
  radius: number,
  rng: () => number
): Point[] {
  const positions: Point[] = [];
  const shape = getShapeForGroup(group.length, rng);
  const baseRadius = radius * (0.5 + rng() * 0.3); // Variação no raio base

  switch (shape) {
    case 'circle':
      const startAngle = rng() * PI2; // Rotação aleatória inicial
      for (let i = 0; i < group.length; i++) {
        const angle = startAngle + (i / group.length) * PI2;
        const radiusVariation = baseRadius * (0.8 + rng() * 0.4); // Variação individual
        const noise = (rng() - 0.5) * 0.05; // Ruído pequeno
        positions.push({
          x: center.x + Math.cos(angle) * radiusVariation + noise,
          y: center.y + Math.sin(angle) * radiusVariation + noise,
        });
      }
      break;

    case 'triangle':
      const triangleRotation = rng() * PI2;
      for (let i = 0; i < group.length; i++) {
        const angle = triangleRotation + (i / group.length) * PI2 + Math.PI / 6;
        const pointRadius = baseRadius * (0.7 + rng() * 0.6);
        const noise = (rng() - 0.5) * 0.08;
        positions.push({
          x: center.x + Math.cos(angle) * pointRadius + noise,
          y: center.y + Math.sin(angle) * pointRadius + noise,
        });
      }
      break;

    case 'square':
      const halfSide = baseRadius * (0.6 + rng() * 0.3);
      const squareRotation = rng() * Math.PI / 4; // Rotação aleatória
      const points = [
        { x: center.x - halfSide, y: center.y - halfSide },
        { x: center.x + halfSide, y: center.y - halfSide },
        { x: center.x + halfSide, y: center.y + halfSide },
        { x: center.x - halfSide, y: center.y + halfSide },
      ];

      for (let i = 0; i < group.length; i++) {
        const idx = i % 4;
        const point = points[idx];
        // Aplicar rotação e ruído
        const rotatedX = Math.cos(squareRotation) * (point.x - center.x) - Math.sin(squareRotation) * (point.y - center.y) + center.x;
        const rotatedY = Math.sin(squareRotation) * (point.x - center.x) + Math.cos(squareRotation) * (point.y - center.y) + center.y;
        const noise = (rng() - 0.5) * 0.06;
        positions.push({ 
          x: rotatedX + noise, 
          y: rotatedY + noise 
        });
      }
      break;

    case 'zigzag':
      const zigzagAngle = (rng() - 0.5) * Math.PI / 3; // Ângulo aleatório
      for (let i = 0; i < group.length; i++) {
        const t = i / Math.max(1, group.length - 1);
        const baseX = baseRadius * (2 * t - 1);
        const baseY = baseRadius * (i % 2 === 0 ? -0.5 : 0.5) * (0.7 + rng() * 0.6);
        const rotatedX = Math.cos(zigzagAngle) * baseX - Math.sin(zigzagAngle) * baseY;
        const rotatedY = Math.sin(zigzagAngle) * baseX + Math.cos(zigzagAngle) * baseY;
        positions.push({ 
          x: center.x + rotatedX + (rng() - 0.5) * 0.05, 
          y: center.y + rotatedY + (rng() - 0.5) * 0.05 
        });
      }
      break;

    case 'spiral':
      const spiralStart = rng() * PI2;
      const spiralTightness = 3 + rng() * 3; // Variação na espiral
      for (let i = 0; i < group.length; i++) {
        const t = i / Math.max(1, group.length - 1);
        const spiralRadius = baseRadius * t * (0.7 + rng() * 0.6);
        const angle = spiralStart + t * spiralTightness * Math.PI;
        positions.push({
          x: center.x + Math.cos(angle) * spiralRadius + (rng() - 0.5) * 0.04,
          y: center.y + Math.sin(angle) * spiralRadius + (rng() - 0.5) * 0.04,
        });
      }
      break;

    default:
      for (let i = 0; i < group.length; i++) {
        const angle = rng() * PI2;
        const radiusVar = baseRadius * (0.5 + rng() * 1.0);
        positions.push({
          x: center.x + Math.cos(angle) * radiusVar,
          y: center.y + Math.sin(angle) * radiusVar,
        });
      }
  }

  return positions;
}

function adjustPositionsByTime(
  positions: Point[],
  group: OnsetData[]
): Point[] {
  if (positions.length <= 1 || group.length <= 1) return positions;

  const adjusted: Point[] = [positions[0]];
  const baseTime = group[0].time;

  for (let i = 1; i < positions.length; i++) {
    const prev = positions[i - 1];
    const curr = positions[i];
    const timeDiff = (group[i].time - baseTime) * TIME_SCALE;

    const dx = curr.x - prev.x;
    const dy = curr.y - prev.y;
    const magnitude = Math.hypot(dx, dy);

    if (magnitude === 0) {
      adjusted.push(curr);
      continue;
    }

    const scaledDistance = Math.max(0.05, timeDiff * TIME_DISTANCE_SCALE);
    const nx = dx / magnitude;
    const ny = dy / magnitude;

    adjusted.push({
      x: prev.x + nx * scaledDistance,
      y: prev.y + ny * scaledDistance,
    });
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
    angle = lastAngle + (rng() - 0.5) * ANGLE_RANDOM * 0.8;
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
  settings: GenerationSettings
) => {
  const { minDist, radius, angleMinDegrees, groupAngleCosineThreshold } =
    settings;
  const centerTime = group[0].time * TIME_SCALE;
  const center = global.find(centerTime, minDist);

  let geometricPositions = generateGeometricPositions(
    group,
    center,
    radius,
    rng
  );
  geometricPositions = adjustPositionsByTime(geometricPositions, group);

  const positions: Point[] = [];

  for (let i = 0; i < group.length; i++) {
    const time = group[i].time * TIME_SCALE;
    let pos = geometricPositions[i];
    let valid = false;
    let tries = 0;
    const spread = 1.0 + group[i].strength * 0.2;

    while (!valid && tries < MAX_TRIES) {
      tries++;
      if (!pos || !isFinite(pos.x) || !isFinite(pos.y)) {
        if (i === 0) {
          pos = global.find(time);
        } else {
          pos = nextPosition(positions, radius, rng);
        }
      }

      pos = optimize(pos, positions, minDist * 1.2, spread); // Reduzir para permitir mais distribuição
      valid = global.valid(pos.x, pos.y, time);

      // Verificação mais permissiva de distância dentro do grupo
      if (valid && i > 0) {
        for (let j = 0; j < positions.length; j++) {
          const distance = Math.hypot(pos.x - positions[j].x, pos.y - positions[j].y);
          const requiredDistance = minDist * 1.1; // Reduzido para permitir mais proximidade
          if (distance < requiredDistance) {
            valid = false;
            break;
          }
        }
      }

      if (valid && i > 0) {
        if (
          i >= 2 &&
          !isAnglePlayable(
            positions[i - 2],
            positions[i - 1],
            pos,
            angleMinDegrees
          )
        )
          valid = false;
        if (
          valid &&
          i >= 1 &&
          !groupAngleOk(positions, pos, groupAngleCosineThreshold)
        )
          valid = false;
        if (valid && GROUP_INTERSECTION_CHECK) {
          for (
            let j = Math.max(0, i - SEGMENT_INTERSECT_LOOKBACK - 1);
            j < i - 1;
            j++
          ) {
            if (
              segmentsIntersect(
                positions[j],
                positions[j + 1],
                positions[i - 1],
                pos
              )
            ) {
              valid = false;
              break;
            }
          }
        }
      }

      if (!valid) {
        // Movimento mais agressivo para evitar sobreposição
        const moveDistance = minDist * (0.5 + rng() * 0.5);
        const angle = rng() * 2 * Math.PI;
        pos = {
          x: pos.x + Math.cos(angle) * moveDistance,
          y: pos.y + Math.sin(angle) * moveDistance,
        };
      }
    }

    let finalPos = pos;
    if (!finalPos || !valid) finalPos = global.find(time, minDist);
    if (!finalPos || !isFinite(finalPos.x) || !isFinite(finalPos.y))
      finalPos = { x: 0.8, y: 0.8 }; // Posição segura longe do centro

    positions.push(finalPos);
    global.register(finalPos.x, finalPos.y, time);
  }

  return positions;
};
