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

// Minimum time gap between notes in seconds
const MIN_NOTE_GAP_SECONDS = 0.15;

/**
 * Filters onsets to ensure minimum time gap between consecutive notes
 * Keeps the stronger note when two are too close together
 */
function enforceMinimumTimeGap(onsets: OnsetData[]): OnsetData[] {
  if (onsets.length <= 1) return onsets;

  const sorted = [...onsets].sort((a, b) => a.time - b.time);
  const filtered: OnsetData[] = [sorted[0]];

  for (let i = 1; i < sorted.length; i++) {
    const current = sorted[i];
    const last = filtered[filtered.length - 1];
    const timeDiff = current.time - last.time;

    if (timeDiff >= MIN_NOTE_GAP_SECONDS) {
      // Gap is large enough, keep this note
      filtered.push(current);
    } else {
      // Notes too close - keep the stronger one
      if (current.strength > last.strength) {
        filtered[filtered.length - 1] = current;
      }
      // Otherwise keep the existing note (last)
    }
  }

  return filtered;
}

export function generatePositionedGroups(
  onsets: OnsetData[],
  isMobile: boolean,
  settings: GenerationSettings,
  seed = 'rhythm-game-position-seed'
): PositionedGroup[] {
  const margin = isMobile ? 0.12 : 0.1;
  const rng = seedrandom(seed);

  // Enforce minimum time gap between notes
  const spacedOnsets = enforceMinimumTimeGap(onsets);

  const groups = createGroups(spacedOnsets, isMobile, settings);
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
