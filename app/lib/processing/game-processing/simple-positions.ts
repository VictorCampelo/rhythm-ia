import { GenerationSettings, OnsetData } from '@/lib/types/game-canvas-types';
import { SimplePositionManager } from './simple-position-manager';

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

  // Get a center position for this group - this forces distribution across screen
  const center = positionManager.findGroupCenter(
    groupIndex,
    group[0].time * 1000
  );

  // Debug: Group center positioning
  // console.log(`Group ${groupIndex}: Center at (${center.x.toFixed(2)}, ${center.y.toFixed(2)})`);

  // Generate positions for each note in the group
  for (let i = 0; i < group.length; i++) {
    const time = group[i].time * 1000;

    const notePos = positionManager.findNotePosition(
      center.x,
      center.y,
      radius,
      i,
      group.length,
      time,
      groupIndex
    );

    positions.push(notePos);
    positionManager.registerPosition(notePos.x, notePos.y, time, groupIndex);
  }

  return positions;
};

// Factory function
export function createSimplePositionManager(
  margin: number,
  isMobile: boolean,
  rng: () => number,
  settings: GenerationSettings
): SimplePositionManager {
  return new SimplePositionManager(margin, isMobile, rng, settings);
}
