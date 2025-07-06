import { OnsetData } from "@/lib/shared/types";
import { GlobalPositionManager } from "./position-manager";

const MOBILE_MIN_DIST = 0.25;
const DESKTOP_MIN_DIST = 0.22;
const MOBILE_RADIUS = 0.38;
const DESKTOP_RADIUS = 0.35;
const MAX_TRIES = 250;
const PI2 = Math.PI * 2;
const DEG2RAD = Math.PI / 180;
const ANGLE_MIN_DEGREES = 40;
const ANGLE_RANDOM = Math.PI / 3.5;
const DIST_MIN_SCALE = 0.4;
const DIST_RANDOM_SCALE = 0.1;
const OPTIMIZE_ITERS = 15;
const OPTIMIZE_STEP = 0.01;
const TIME_SCALE = 1000;
const SEGMENT_INTERSECT_LOOKBACK = 10;
const ANGLE_COSINE_MIN = Math.cos(ANGLE_MIN_DEGREES * DEG2RAD);
const GROUP_ANGLE_COSINE_THRESHOLD = -0.4;
const GROUP_INTERSECTION_CHECK = true;
const TIME_DISTANCE_SCALE = 0.00015;
const MAX_STRENGTH_HISTORY = 10;

type Point = { x: number; y: number };
type ShapeType = "line" | "circle" | "triangle" | "square" | "zigzag" | "spiral";
type PatternType = "line" | "circle" | "arc" | "cluster" | "zigzag";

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

function isAnglePlayable(a: Point, b: Point, c: Point): boolean {
  return angleCosine(a, b, c) <= ANGLE_COSINE_MIN;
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

function groupAngleOk(positions: Point[], next: Point): boolean {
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
  return dot / (magG * magN) > GROUP_ANGLE_COSINE_THRESHOLD;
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
  if (groupSize <= 2) return "line";
  if (groupSize === 3) return "triangle";
  if (groupSize === 4) return rng() < 0.5 ? "square" : "zigzag";

  const shapes: ShapeType[] = ["circle", "spiral", "zigzag"];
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
  const baseRadius = radius * 0.6;

  switch (shape) {
    case "circle":
      for (let i = 0; i < group.length; i++) {
        const angle = (i / group.length) * PI2;
        positions.push({
          x: center.x + Math.cos(angle) * baseRadius,
          y: center.y + Math.sin(angle) * baseRadius
        });
      }
      break;

    case "triangle":
      for (let i = 0; i < group.length; i++) {
        const angle = (i / group.length) * PI2 + Math.PI/6;
        const pointRadius = baseRadius * (i === 0 ? 1 : 0.9 + rng() * 0.2);
        positions.push({
          x: center.x + Math.cos(angle) * pointRadius,
          y: center.y + Math.sin(angle) * pointRadius
        });
      }
      break;

    case "square":
      const halfSide = baseRadius * 0.7;
      const points = [
        { x: center.x - halfSide, y: center.y - halfSide },
        { x: center.x + halfSide, y: center.y - halfSide },
        { x: center.x + halfSide, y: center.y + halfSide },
        { x: center.x - halfSide, y: center.y + halfSide }
      ];

      for (let i = 0; i < group.length; i++) {
        const idx = i % 4;
        positions.push(points[idx]);
      }
      break;

    case "zigzag":
      for (let i = 0; i < group.length; i++) {
        const t = i / (group.length - 1);
        const x = center.x + baseRadius * (2 * t - 1);
        const y = center.y + baseRadius * (i % 2 === 0 ? -0.5 : 0.5);
        positions.push({ x, y });
      }
      break;

    case "spiral":
      for (let i = 0; i < group.length; i++) {
        const t = i / (group.length - 1);
        const spiralRadius = baseRadius * t;
        const angle = t * 4 * Math.PI;
        positions.push({
          x: center.x + Math.cos(angle) * spiralRadius,
          y: center.y + Math.sin(angle) * spiralRadius
        });
      }
      break;

    default:
      for (let i = 0; i < group.length; i++) {
        const angle = rng() * PI2;
        positions.push({
          x: center.x + Math.cos(angle) * baseRadius,
          y: center.y + Math.sin(angle) * baseRadius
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
  
  // Calculate total group duration and music context
  const groupDuration = group.length > 1 ? 
    (group[group.length - 1].time - group[0].time) * TIME_SCALE : 0;
  
  // Estimate total music duration from group data (fallback)
  const estimatedMusicDuration = group.length > 0 ? 
    Math.max(180000, groupDuration * 10) : 180000; // At least 3 minutes

  for (let i = 1; i < positions.length; i++) {
    const prev = positions[i - 1];
    const curr = positions[i];
    const timeDiff = (group[i].time - baseTime) * TIME_SCALE;
    const normalizedTimeDiff = timeDiff / estimatedMusicDuration;

    // Calculate direction vector
    const dx = curr.x - prev.x;
    const dy = curr.y - prev.y;
    const magnitude = Math.hypot(dx, dy);

    if (magnitude === 0) {
      adjusted.push(curr);
      continue;
    }

    // Enhanced distance scaling based on normalized time and group context
    const baseDistanceScale = TIME_DISTANCE_SCALE;
    const normalizedScale = normalizedTimeDiff * 50; // Scale normalized time appropriately
    const durationScale = Math.min(1.5, Math.max(0.5, estimatedMusicDuration / 180000));
    
    // Combine different scaling factors
    const scaledDistance = Math.max(
      0.04, // Minimum distance
      Math.min(
        0.3, // Maximum distance
        (baseDistanceScale * timeDiff + normalizedScale) * durationScale
      )
    );
    
    const nx = dx / magnitude;
    const ny = dy / magnitude;

    adjusted.push({
      x: prev.x + nx * scaledDistance,
      y: prev.y + ny * scaledDistance
    });
  }

  return adjusted;
}

/**
 * Sorts positions to form a clear, non-crossing path.
 * Uses a greedy nearest-neighbor approach with a directional start to avoid complex patterns.
 * @param positions The array of points to sort.
 * @param rng The random number generator.
 * @returns The sorted array of points forming a clear path.
 */
function sortPositionsForPath(positions: Point[], rng: () => number): Point[] {
  if (positions.length <= 2) {
    return positions;
  }

  const result: Point[] = [];
  const remaining = new Set(positions);

  const startDirections = [
    (a: Point, b: Point) => a.x - b.x,
    (a: Point, b: Point) => b.x - a.x,
    (a: Point, b: Point) => a.y - b.y,
    (a: Point, b: Point) => b.y - a.y,
  ];
  const sortFunction =
    startDirections[Math.floor(rng() * startDirections.length)];
  const sortedByDirection = [...positions].sort(sortFunction);
  let currentPoint = sortedByDirection[0];

  result.push(currentPoint);
  remaining.delete(currentPoint);

  while (remaining.size > 0) {
    let nearestPoint: Point | null = null;
    let minDistance = Infinity;

    for (const point of remaining) {
      const distance = Math.hypot(
        currentPoint.x - point.x,
        currentPoint.y - point.y
      );
      if (distance < minDistance) {
        minDistance = distance;
        nearestPoint = point;
      }
    }

    if (nearestPoint) {
      currentPoint = nearestPoint;
      result.push(currentPoint);
      remaining.delete(currentPoint);
    } else {
      break;
    }
  }

  return result;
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

function getPatternType(
  rng: () => number,
  numOnsets: number,
  isMobile: boolean
): PatternType {
  if (numOnsets <= 3) {
    return rng() > 0.5 ? "line" : "arc";
  }
  if (numOnsets <= 6) {
    const r = rng();
    if (r < 0.4) return "line";
    if (r < 0.7) return "arc";
    return "zigzag";
  }
  return rng() > 0.5 ? "circle" : "cluster";
}

function generateLine(
  numOnsets: number,
  center: { x: number; y: number },
  radius: number,
  rng: () => number
): { x: number; y: number }[] {
  const positions = [];
  const angle = rng() * PI2;
  const start = {
    x: center.x - (Math.cos(angle) * radius) / 2,
    y: center.y - (Math.sin(angle) * radius) / 2,
  };
  const end = {
    x: center.x + (Math.cos(angle) * radius) / 2,
    y: center.y + (Math.sin(angle) * radius) / 2,
  };

  for (let i = 0; i < numOnsets; i++) {
    const t = numOnsets > 1 ? i / (numOnsets - 1) : 0.5;
    positions.push({
      x: start.x + (end.x - start.x) * t,
      y: start.y + (end.y - start.y) * t,
    });
  }
  return positions;
}

function generateZigzag(
  numOnsets: number,
  center: { x: number; y: number },
  radius: number,
  rng: () => number
): { x: number; y: number }[] {
  const positions = [];
  const angle = rng() * PI2;
  const start = {
    x: center.x - (Math.cos(angle) * radius) / 2,
    y: center.y - (Math.sin(angle) * radius) / 2,
  };
  const end = {
    x: center.x + (Math.cos(angle) * radius) / 2,
    y: center.y + (Math.sin(angle) * radius) / 2,
  };
  const perpendicularAngle = angle + Math.PI / 2;
  const zigzagAmplitude = radius * 0.3;

  for (let i = 0; i < numOnsets; i++) {
    const t = numOnsets > 1 ? i / (numOnsets - 1) : 0.5;
    const midX = start.x + (end.x - start.x) * t;
    const midY = start.y + (end.y - start.y) * t;

    const offset = (i % 2 === 0 ? 1 : -1) * zigzagAmplitude;

    positions.push({
      x: midX + Math.cos(perpendicularAngle) * offset,
      y: midY + Math.sin(perpendicularAngle) * offset,
    });
  }
  return positions;
}

function generateArc(
  numOnsets: number,
  center: { x: number; y: number },
  radius: number,
  rng: () => number
): { x: number; y: number }[] {
  const positions = [];
  const angleSpan = Math.min(PI2 * 0.75, (numOnsets - 1) * 0.5);
  const startAngle = rng() * PI2;

  for (let i = 0; i < numOnsets; i++) {
    const t = numOnsets > 1 ? i / (numOnsets - 1) : 0;
    const angle = startAngle + (t - 0.5) * angleSpan;
    positions.push({
      x: center.x + Math.cos(angle) * radius,
      y: center.y + Math.sin(angle) * radius,
    });
  }
  return positions;
}

function generateCluster(
  numOnsets: number,
  center: { x: number; y: number },
  radius: number,
  rng: () => number
): { x: number; y: number }[] {
  const positions = [{ ...center }];
  for (let i = 1; i < numOnsets; i++) {
    const angle = rng() * PI2;
    const r = radius * (0.4 + rng() * 0.6);
    positions.push({
      x: center.x + Math.cos(angle) * r,
      y: center.y + Math.sin(angle) * r,
    });
  }
  return positions;
}

function generateCircle(
  numOnsets: number,
  center: { x: number; y: number },
  radius: number,
  rng: () => number
): { x: number; y: number }[] {
  const positions = [];
  const angleOffset = rng() * PI2;
  for (let i = 0; i < numOnsets; i++) {
    const angle = (i / numOnsets) * PI2;
    positions.push({
      x: center.x + Math.cos(angle + angleOffset) * radius,
      y: center.y + Math.sin(angle + angleOffset) * radius,
    });
  }
  return positions;
}

function generatePattern(
  patternType: PatternType,
  numOnsets: number,
  center: { x: number; y: number },
  radius: number,
  rng: () => number
): { x: number; y: number }[] {
  switch (patternType) {
    case "line":
      return generateLine(numOnsets, center, radius, rng);
    case "zigzag":
      return generateZigzag(numOnsets, center, radius, rng);
    case "arc":
      return generateArc(numOnsets, center, radius, rng);
    case "cluster":
      return generateCluster(numOnsets, center, radius, rng);
    case "circle":
    default:
      return generateCircle(numOnsets, center, radius, rng);
  }
}

export const generatePositions = (
  group: OnsetData[],
  margin: number,
  global: GlobalPositionManager,
  isMobile: boolean,
  rng: () => number
) => {
  const minDist = isMobile ? MOBILE_MIN_DIST : DESKTOP_MIN_DIST;
  const radius = isMobile ? MOBILE_RADIUS : DESKTOP_RADIUS;

  // Calculate adaptive distances based on group timing characteristics
  const groupTimeSpan = group.length > 1 ? 
    (group[group.length - 1].time - group[0].time) * TIME_SCALE : 0;
  
  // Estimate music duration and calculate normalized group span
  const estimatedMusicDuration = Math.max(180000, groupTimeSpan * 15); // More conservative estimate
  const normalizedGroupSpan = groupTimeSpan / estimatedMusicDuration;
  
  // Adaptive minimum distance based on group timing density
  const timingDensity = group.length > 1 ? group.length / (groupTimeSpan / 1000) : 1;
  const densityScale = Math.min(1.4, Math.max(0.7, 1 / Math.sqrt(timingDensity)));
  const adaptiveMinDist = minDist * densityScale;
  
  // Adaptive radius based on normalized group span
  const spanScale = Math.min(1.3, Math.max(0.8, 1 + normalizedGroupSpan * 10));
  const adaptiveRadius = radius * spanScale;

  // Find initial anchor point
  const centerTime = group[0].time * TIME_SCALE;
  const center = global.find(centerTime, adaptiveMinDist);

  // Generate geometric pattern positions with adaptive parameters
  let geometricPositions = generateGeometricPositions(group, center, adaptiveRadius, rng);

  // Adjust distances based on time differences with improved normalization
  geometricPositions = adjustPositionsByTime(geometricPositions, group);

  // Sort positions into a clear path to ensure logical numbering
  geometricPositions = sortPositionsForPath(geometricPositions, rng);

  // Validate and optimize positions
  const positions: Point[] = [];

  for (let i = 0; i < group.length; i++) {
    const time = group[i].time * TIME_SCALE;
    let pos = geometricPositions[i];
    let valid = false;
    let tries = 0;
    const spread = 1.0 + group[i].strength * 0.2;

    // Enhanced position validation with adaptive parameters
    while (!valid && tries < MAX_TRIES) {
      tries++;
      if (!pos || !isFinite(pos.x) || !isFinite(pos.y)) {
        if (i === 0) {
          pos = global.find(time, adaptiveMinDist);
        } else {
          pos = nextPosition(positions, adaptiveRadius, rng);
        }
      }

      pos = optimize(pos, positions, adaptiveMinDist, spread);
      valid = global.valid(pos.x, pos.y, time, adaptiveMinDist);

      if (valid && i > 0) {
        if (i >= 2 && !isAnglePlayable(positions[i - 2], positions[i - 1], pos))
          valid = false;
        if (valid && i >= 1 && !groupAngleOk(positions, pos)) valid = false;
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
        // Slightly modify position with adaptive scaling
        const positionJitter = adaptiveMinDist * 0.3;
        pos = {
          x: pos.x + (rng() - 0.5) * positionJitter,
          y: pos.y + (rng() - 0.5) * positionJitter
        };
      }
    }

    let finalPos = pos;
    if (!finalPos || !valid) finalPos = global.find(time, adaptiveMinDist);
    if (!finalPos || !isFinite(finalPos.x) || !isFinite(finalPos.y))
      finalPos = { x: 0.5, y: 0.5 };

    positions.push(finalPos);
    global.register(finalPos.x, finalPos.y, time);
  }

  return positions;
};
