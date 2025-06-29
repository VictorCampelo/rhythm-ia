import { OnsetData } from "../shared/types";
import { GlobalPositionManager } from "./position-manager";

const ANGLE_DEGREES = 20;
const MOBILE_MIN_DISTANCE = 0.25;
const DESKTOP_MIN_DISTANCE = 0.2;
const MOBILE_RADIUS = 0.45;
const DESKTOP_RADIUS = 0.4;
const MAX_ATTEMPTS = 200;

const calculateCosine = (degrees: number) => Math.cos((degrees * Math.PI) / 180);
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

const generateNextPosition = (
  prevPosition: { x: number; y: number },
  radius: number,
  rng: () => number,
  learningRate = 0.1
) => {
  const angle = rng() * Math.PI * 2;
  const distance = radius * (1 - Math.exp(-learningRate * rng()));

  const x = prevPosition.x + Math.cos(angle) * distance;
  const y = prevPosition.y + Math.sin(angle) * distance;

  return { x, y };
};

const optimizePosition = (
  position: { x: number; y: number },
  positions: { x: number; y: number }[],
  minDistance: number
) => {
  const gradientStep = 0.01;
  let optimizedPosition = { ...position };

  for (let i = 0; i < 10; i++) {
    let gradientX = 0;
    let gradientY = 0;

    positions.forEach(p => {
      const dx = optimizedPosition.x - p.x;
      const dy = optimizedPosition.y - p.y;
      const distance = Math.hypot(dx, dy);

      if (distance < minDistance) {
        gradientX += dx / distance;
        gradientY += dy / distance;
      }
    });

    optimizedPosition.x += gradientStep * gradientX;
    optimizedPosition.y += gradientStep * gradientY;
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
  const learningRate = 0.15;

  for (let i = 0; i < group.length; i++) {
    const time = group[i].time * 1000;
    let position = null;
    let isValid = false;
    let attempts = 0;

    while (!isValid && attempts < MAX_ATTEMPTS) {
      attempts++;

      if (i > 0) {
        position = generateNextPosition(positions[i - 1], radius, rng, learningRate);
        position = optimizePosition(position, positions, minDistance);
      } else {
        position = global.find(time, minDistance);
      }

      isValid = i < 2
        ? global.valid(position.x, position.y, time, minDistance)
        : global.valid(position.x, position.y, time, minDistance) &&
          isValidAngle(positions[i - 2], positions[i - 1], position);

      if (attempts > MAX_ATTEMPTS / 2 && !isValid) {
        position = global.find(time, minDistance);
        position = optimizePosition(position, positions, minDistance);
        isValid = i < 2 || isValidAngle(positions[i - 2], positions[i - 1], position);
      }
    }

    const finalPosition = position || global.find(time, minDistance);
    positions.push(finalPosition);
    global.register(finalPosition.x, finalPosition.y, time);
  }

  return positions;
};
