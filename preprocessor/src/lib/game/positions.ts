import { OnsetData } from "../shared/types";
import { GlobalPositionManager } from "./position-manager";

const ANGLE_DEGREES = 80;
const MOBILE_MIN_DISTANCE = 0.22;
const DESKTOP_MIN_DISTANCE = 0.20;
const MOBILE_RADIUS = 0.38;
const DESKTOP_RADIUS = 0.35;
const MAX_ATTEMPTS = 200;
const PI = Math.PI;
const PI_TIMES_2 = Math.PI * 2;
const DEGREES_TO_RADIANS = Math.PI / 180;
const GRADIENT_STEP = 0.01;
const OPTIMIZATION_ITERATIONS = 10;
const LEARNING_RATE_DEFAULT = 0.1;
const LEARNING_RATE_POSITIONS = 0.15;
const MAX_ATTEMPTS_HALF = MAX_ATTEMPTS / 2;
const TIME_MULTIPLIER = 1000;
const VECTOR_COUNT = 5;
const ANGLE_RANDOMNESS = PI / 4;
const DISTANCE_MIN_SCALE = 0.5;
const DISTANCE_RANDOM_SCALE = 0.1;
const GROUP_ANGLE_COSINE_THRESHOLD = -0.5; // Corresponds to 120 degrees

const calculateCosine = (degrees: number) => Math.cos(degrees * DEGREES_TO_RADIANS);
const MIN_COSINE = calculateCosine(ANGLE_DEGREES);

const isValidAngle = (
  point1: { x: number; y: number },
  point2: { x: number; y: number },
  point3: { x: number; y: number }
) => {
  const vector1 = {
    x: point1.x - point2.x,
    y: point1.y - point2.y
  };

  const vector2 = {
    x: point3.x - point2.x,
    y: point3.y - point2.y
  };

  const dotProduct = vector1.x * vector2.x + vector1.y * vector2.y;
  const magnitude1 = Math.hypot(vector1.x, vector1.y);
  const magnitude2 = Math.hypot(vector2.x, vector2.y);

  if (magnitude1 === 0 || magnitude2 === 0) return false;

  return dotProduct / (magnitude1 * magnitude2) <= MIN_COSINE;
};

type Point = { x: number; y: number };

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

function doSegmentsIntersect(p1: Point, q1: Point, p2: Point, q2: Point): boolean {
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

const hasAcceptableGroupAngle = (
  allPositions: Point[],
  newPosition: Point
): boolean => {
  const n = allPositions.length;
  if (n < 2) return true;

  const groupStart = allPositions[0];
  const groupEnd = allPositions[n - 1];

  const groupVector = {
    x: groupEnd.x - groupStart.x,
    y: groupEnd.y - groupStart.y,
  };
  const nextVector = {
    x: newPosition.x - groupEnd.x,
    y: newPosition.y - groupEnd.y,
  };

  const magGroup = Math.hypot(groupVector.x, groupVector.y);
  const magNext = Math.hypot(nextVector.x, nextVector.y);

  if (magGroup === 0 || magNext === 0) return true;

  const dotProduct =
    groupVector.x * nextVector.x + groupVector.y * nextVector.y;

  return dotProduct / (magGroup * magNext) > GROUP_ANGLE_COSINE_THRESHOLD;
};

const generateNextPosition = (
  positions: { x: number; y: number }[],
  radius: number,
  rng: () => number
) => {
  const prevPosition = positions[positions.length - 1];
  let angle = rng() * PI_TIMES_2;

  if (positions.length > 1) {
    const p1 = positions[positions.length - 2];
    const p2 = prevPosition;
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const lastAngle = Math.atan2(dy, dx);
    angle = lastAngle + (rng() - 0.5) * ANGLE_RANDOMNESS;
  }

  const distance = radius * (DISTANCE_MIN_SCALE + rng() * DISTANCE_RANDOM_SCALE);
  const x = prevPosition.x + Math.cos(angle) * distance;
  const y = prevPosition.y + Math.sin(angle) * distance;

  return { x, y };
};

const optimizePosition = (
  position: { x: number; y: number },
  positions: { x: number; y: number }[],
  minDistance: number
) => {
  let optimizedPosition = { ...position };

  for (let i = 0; i < OPTIMIZATION_ITERATIONS; i++) {
    let gradientX = 0;
    let gradientY = 0;

    positions.forEach(p => {
      const dx = optimizedPosition.x - p.x;
      const dy = optimizedPosition.y - p.y;
      const distance = Math.hypot(dx, dy);

      if (distance > 0 && distance < minDistance) {
        gradientX += dx / distance;
        gradientY += dy / distance;
      }
    });

    optimizedPosition.x += GRADIENT_STEP * gradientX;
    optimizedPosition.y += GRADIENT_STEP * gradientY;
  }

  return optimizedPosition;
};

export const generatePositions = (
  group: OnsetData[],
  margin: number,
  global: GlobalPositionManager,
  isMobile: boolean,
  rng: () => number
) => {
  const positions: { x: number; y: number }[] = [];
  const minDistance = isMobile ? MOBILE_MIN_DISTANCE : DESKTOP_MIN_DISTANCE;
  const radius = isMobile ? MOBILE_RADIUS : DESKTOP_RADIUS;

  for (let i = 0; i < group.length; i++) {
    const time = group[i].time * TIME_MULTIPLIER;
    let position: { x: number; y: number } | null = null;
    let isValid = false;
    let attempts = 0;

    while (!isValid && attempts < MAX_ATTEMPTS) {
      attempts++;

      if (i > 0) {
        position = generateNextPosition(positions, radius, rng);
        position = optimizePosition(position, positions, minDistance);
        if (!isFinite(position.x) || !isFinite(position.y)) {
          position = global.find(time, minDistance);
        }
      } else {
        position = global.find(time, minDistance);
      }

      isValid = global.valid(position.x, position.y, time, minDistance);

      if (isValid && i > 0) {
        if (i >= 2) {
          if (!isValidAngle(positions[i - 2], positions[i - 1], position)) {
            isValid = false;
          }
        }
        if (isValid && i >= 1) {
          if (!hasAcceptableGroupAngle(positions, position)) {
            isValid = false;
          }
        }
        if (isValid) {
          for (let j = 0; j < i - 2; j++) {
            if (
              doSegmentsIntersect(
                positions[j],
                positions[j + 1],
                positions[i - 1],
                position
              )
            ) {
              isValid = false;
              break;
            }
          }
        }
      }

      if (attempts > MAX_ATTEMPTS_HALF && !isValid) {
        position = global.find(time, minDistance);
        position = optimizePosition(position, positions, minDistance);
        isValid =
          i < VECTOR_COUNT ||
          isValidAngle(positions[i - 2], positions[i - 1], position);
      }
    }

    let finalPosition = position;
    if (!finalPosition || !isValid) {
      finalPosition = global.find(time, minDistance);
    }

    if (!finalPosition || !isFinite(finalPosition.x) || !isFinite(finalPosition.y)) {
      console.error(
        "Could not determine a valid finite position. Defaulting to center."
      );
      finalPosition = { x: 0.5, y: 0.5 };
    }

    positions.push(finalPosition);
    global.register(finalPosition.x, finalPosition.y, time);
  }

  return positions;
};

