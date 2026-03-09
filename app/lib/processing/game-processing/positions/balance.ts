import { NoteType, OnsetData } from '@/lib/types/game-canvas-types';
import { calculateDistance } from './distance';
import { MAX_GROUP_SIZE_LIMIT } from './shapes';

export const GROUP_MERGE_THRESHOLD = 1.1;
const TYPE_SPLIT_TIME_THRESHOLD_MS = 45;

function getDominantTypeForGroup(group: OnsetData[]): NoteType {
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
}

function canMergeGroups(a: OnsetData[], b: OnsetData[]): boolean {
  if (a.length === 0 || b.length === 0) return true;

  const typeA = getDominantTypeForGroup(a);
  const typeB = getDominantTypeForGroup(b);
  const timeDiff = (b[0].time - a[a.length - 1].time) * 1000;

  if (typeA === typeB) return true;
  if (typeA === 'full' || typeB === 'full') {
    return timeDiff <= TYPE_SPLIT_TIME_THRESHOLD_MS;
  }

  return timeDiff <= TYPE_SPLIT_TIME_THRESHOLD_MS;
}

function tryMergeWithPrevious(
  currentGroup: OnsetData[],
  prevGroup: OnsetData[] | undefined,
  effectiveMaxSize: number,
  mergeWithPrevCost: number,
  mergeWithNextCost: number
): boolean {
  if (!prevGroup) return false;
  if (prevGroup.length + currentGroup.length > effectiveMaxSize) return false;
  if (!canMergeGroups(prevGroup, currentGroup)) return false;
  if (mergeWithPrevCost >= mergeWithNextCost) return false;
  if (mergeWithPrevCost >= GROUP_MERGE_THRESHOLD) return false;

  prevGroup.push(...currentGroup);
  return true;
}

function tryMergeWithNext(
  currentGroup: OnsetData[],
  nextGroup: OnsetData[] | undefined,
  effectiveMaxSize: number,
  mergeWithNextCost: number
): boolean {
  if (!nextGroup) return false;
  if (currentGroup.length + nextGroup.length > effectiveMaxSize) return false;
  if (!canMergeGroups(currentGroup, nextGroup)) return false;
  if (mergeWithNextCost >= GROUP_MERGE_THRESHOLD) return false;

  currentGroup.push(...nextGroup);
  return true;
}

function splitLargeGroup(
  group: OnsetData[],
  effectiveMaxSize: number
): OnsetData[][] {
  const chunks: OnsetData[][] = [];
  let remaining = group;

  while (remaining.length > effectiveMaxSize) {
    chunks.push(remaining.slice(0, effectiveMaxSize));
    remaining = remaining.slice(effectiveMaxSize);
  }

  if (remaining.length > 0) {
    chunks.push(remaining);
  }

  return chunks;
}

function handleSmallGroup(
  currentGroup: OnsetData[],
  balanced: OnsetData[][],
  groups: OnsetData[][],
  index: number,
  effectiveMaxSize: number
): boolean {
  const prevGroup = balanced[balanced.length - 1];
  const nextGroup = groups[index + 1];

  const mergeWithPrevCost = prevGroup
    ? calculateDistance(prevGroup[prevGroup.length - 1], currentGroup[0])
    : Infinity;
  const mergeWithNextCost = nextGroup
    ? calculateDistance(currentGroup[currentGroup.length - 1], nextGroup[0])
    : Infinity;

  if (
    tryMergeWithPrevious(
      currentGroup,
      prevGroup,
      effectiveMaxSize,
      mergeWithPrevCost,
      mergeWithNextCost
    )
  ) {
    return false;
  }

  if (
    tryMergeWithNext(
      currentGroup,
      nextGroup,
      effectiveMaxSize,
      mergeWithNextCost
    )
  ) {
    groups.splice(index + 1, 1);
  }

  balanced.push(currentGroup);
  return true;
}

export function balanceGroups(
  groups: OnsetData[][],
  minSize: number,
  maxSize: number
): OnsetData[][] {
  const balanced: OnsetData[][] = [];
  const effectiveMaxSize = Math.min(maxSize, MAX_GROUP_SIZE_LIMIT);
  let i = 0;

  while (i < groups.length) {
    const currentGroup = groups[i];

    if (currentGroup.length < minSize) {
      handleSmallGroup(currentGroup, balanced, groups, i, effectiveMaxSize);
    } else if (currentGroup.length > effectiveMaxSize) {
      balanced.push(...splitLargeGroup(currentGroup, effectiveMaxSize));
    } else {
      balanced.push(currentGroup);
    }

    i++;
  }

  return balanced.filter(g => g.length > 0);
}
