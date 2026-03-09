import {
  GenerationSettings,
  NoteType,
  OnsetData,
} from '@/lib/types/game-canvas-types';
import { SimplePositionManager } from './manager';

type Point = { x: number; y: number };

const getDominantTypeForGroup = (group: OnsetData[]): NoteType => {
  const score: Record<NoteType, number> = {
    bass: 0,
    mid: 0,
    treble: 0,
    full: 0,
  };

  for (const onset of group) {
    score[onset.type] += onset.strength + (onset.flux || 0) * 0.5;
  }

  return (Object.entries(score).sort((a, b) => b[1] - a[1])[0]?.[0] ??
    'mid') as NoteType;
};

const isValidPosition = (
  pos: Point,
  existingPositions: Point[],
  minDistance: number
): boolean => {
  for (const existing of existingPositions) {
    const distance = Math.hypot(pos.x - existing.x, pos.y - existing.y);
    if (distance < minDistance) {
      return false;
    }
  }
  return true;
};

const findNonOverlappingPosition = (
  preferredPos: Point,
  existingPositions: Point[],
  minDistance: number,
  rng: () => number,
  maxAttempts: number = 50
): Point => {
  if (isValidPosition(preferredPos, existingPositions, minDistance)) {
    return preferredPos;
  }

  // Try spiral outward from preferred position
  for (let radius = minDistance; radius <= 0.4; radius += minDistance * 0.5) {
    const angleStep = Math.PI / 8;
    const startAngle = rng() * Math.PI * 2;

    for (let angle = 0; angle < Math.PI * 2; angle += angleStep) {
      const candidate = {
        x: Math.max(
          0.08,
          Math.min(0.92, preferredPos.x + Math.cos(startAngle + angle) * radius)
        ),
        y: Math.max(
          0.08,
          Math.min(0.92, preferredPos.y + Math.sin(startAngle + angle) * radius)
        ),
      };

      if (isValidPosition(candidate, existingPositions, minDistance)) {
        return candidate;
      }
    }
  }

  // Random fallback
  for (let i = 0; i < maxAttempts; i++) {
    const candidate = {
      x: 0.1 + rng() * 0.8,
      y: 0.1 + rng() * 0.8,
    };

    if (isValidPosition(candidate, existingPositions, minDistance)) {
      return candidate;
    }
  }

  // Last resort: return with small random offset
  return {
    x: Math.max(0.08, Math.min(0.92, preferredPos.x + (rng() - 0.5) * 0.2)),
    y: Math.max(0.08, Math.min(0.92, preferredPos.y + (rng() - 0.5) * 0.2)),
  };
};

export const generateSimplePositions = (
  group: OnsetData[],
  margin: number,
  positionManager: SimplePositionManager,
  isMobile: boolean,
  rng: () => number,
  settings: GenerationSettings,
  groupIndex: number = 0
): Point[] => {
  void margin;
  void isMobile;
  const { radius } = settings;
  const positions: Point[] = [];
  const allPlacedPositions: Point[] = [];

  if (group.length === 0) return positions;
  const dominantType = getDominantTypeForGroup(group);

  const center = positionManager.findGroupCenter(
    groupIndex,
    group.length,
    dominantType,
    group[0].time * 1000
  );

  const allGroupPositions = positionManager.generateGroupPositions(
    center.x,
    center.y,
    radius,
    group.length,
    groupIndex
  );

  for (let i = 0; i < group.length; i++) {
    const time = group[i].time * 1000;
    const preferredPos = allGroupPositions[i];
    const intraGroupSpacing = Math.max(
      settings.minSpacing,
      Math.min(settings.minDist, settings.minSpacing * 1.2)
    );

    // Find a non-overlapping position using settings.minSpacing
    const withinGroupPos = findNonOverlappingPosition(
      preferredPos,
      allPlacedPositions,
      intraGroupSpacing,
      rng
    );

    const finalPos = positionManager.adjustForOverlap(
      withinGroupPos.x,
      withinGroupPos.y,
      groupIndex,
      time,
      Math.max(settings.groupSpacing, settings.minSpacing, settings.minDist)
    );

    positions.push(finalPos);
    allPlacedPositions.push(finalPos);
    positionManager.registerPosition(finalPos.x, finalPos.y, time, groupIndex);
  }

  return positions;
};

export function createSimplePositionManager(
  margin: number,
  isMobile: boolean,
  rng: () => number,
  settings: GenerationSettings
): SimplePositionManager {
  return new SimplePositionManager(margin, isMobile, rng, settings);
}
