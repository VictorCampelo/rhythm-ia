import {
  ClickablePoint,
  GenerationSettings,
  OnsetData,
} from '@/lib/types/game-canvas-types';
import seedrandom from 'seedrandom';
import { createGroups } from './create-groups';
import {
  createSimplePositionManager,
  generateSimplePositions,
} from './position-assignment';
import { improvePointPositions } from './position-improver';

type PositionedGroup = {
  onsets: OnsetData[];
  positions: { x: number; y: number }[];
};

export function generatePositionedGroups(
  onsets: OnsetData[],
  isMobile: boolean,
  settings: GenerationSettings,
  seed = 'rhythm-game-position-seed'
): PositionedGroup[] {
  const margin = isMobile ? 0.12 : 0.1;
  const rng = seedrandom(seed);
  const groups = createGroups(onsets, isMobile, settings);
  const manager = createSimplePositionManager(margin, isMobile, rng, settings);

  return groups.map((group, groupIndex) => ({
    onsets: group,
    positions: generateSimplePositions(
      group,
      margin,
      manager,
      isMobile,
      rng,
      settings,
      groupIndex
    ),
  }));
}

export function enhanceClickablePositions(
  groups: ClickablePoint[][],
  canvasWidth = 1,
  canvasHeight = 1,
  minDistance = 0.08
): ClickablePoint[][] {
  return improvePointPositions(groups, canvasWidth, canvasHeight, minDistance);
}

export { createGroups } from './create-groups';
export {
  createSimplePositionManager,
  generateSimplePositions,
} from './position-assignment';
export { improvePointPositions } from './position-improver';
