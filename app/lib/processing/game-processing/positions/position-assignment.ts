import { GenerationSettings, OnsetData } from '@/lib/types/game-canvas-types';
import { SimplePositionManager } from './manager';

type Point = { x: number; y: number };

export const generateSimplePositions = (
  group: OnsetData[],
  margin: number,
  positionManager: SimplePositionManager,
  isMobile: boolean,
  rng: () => number,
  settings: GenerationSettings,
  groupIndex: number = 0
): Point[] => {
  const { radius } = settings;
  const positions: Point[] = [];

  if (group.length === 0) return positions;

  const center = positionManager.findGroupCenter(
    groupIndex,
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
    const notePos = allGroupPositions[i];

    positions.push(notePos);
    positionManager.registerPosition(notePos.x, notePos.y, time, groupIndex);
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
