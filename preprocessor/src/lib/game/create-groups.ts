import { OnsetData } from "../shared/types";

const MIN_MOBILE_GROUP_SIZE = 1;
const MAX_MOBILE_GROUP_SIZE = 5;
const MIN_DESKTOP_GROUP_SIZE = 1;
const MAX_DESKTOP_GROUP_SIZE = 5;
const TIME_WEIGHT = 0.7;
const STRENGTH_WEIGHT = 0.3;
const PATTERN_WEIGHT = 0.1;
const TIME_SCALE_FACTOR = 1000;
const TIME_NORMALIZATION_FACTOR = 500;
const MAX_TIME_GAP_MS = 450;
const STREAM_TIME_GAP_MS = 150;
const MIN_STREAM_SIZE = 3;
const STRENGTH_THRESHOLD = 0.35;
const ADAPTIVE_GAP_MULTIPLIER = 1.3;
const GROUP_MERGE_THRESHOLD = 1.5;

const getMinMax = (isMobile: boolean) => ({
  min: isMobile ? MIN_MOBILE_GROUP_SIZE : MIN_DESKTOP_GROUP_SIZE,
  max: isMobile ? MAX_MOBILE_GROUP_SIZE : MAX_DESKTOP_GROUP_SIZE,
});

function calculateDistance(a: OnsetData, b: OnsetData): number {
  const timeDiff = Math.abs(a.time - b.time) * TIME_SCALE_FACTOR;
  const strengthDiff = Math.abs(a.strength - b.strength);
  const patternDiff = a.patternId === b.patternId ? 0 : 1;
  return (
    TIME_WEIGHT * (timeDiff / TIME_NORMALIZATION_FACTOR) +
    STRENGTH_WEIGHT * strengthDiff +
    PATTERN_WEIGHT * patternDiff
  );
}

// Calcula o gap adaptativo entre onsets baseado na mediana dos intervalos
function calculateAdaptiveGap(onsets: OnsetData[]): number {
  if (onsets.length < 2) return MAX_TIME_GAP_MS;
  const intervals: number[] = [];
  for (let i = 1; i < onsets.length; i++) {
    intervals.push((onsets[i].time - onsets[i - 1].time) * 1000);
  }
  intervals.sort((a, b) => a - b);
  const q3 = intervals[Math.floor(intervals.length * 0.75)];
  return Math.min(MAX_TIME_GAP_MS, q3 * ADAPTIVE_GAP_MULTIPLIER);
}

// Agrupa onsets em "streams" se estiverem próximos no tempo
function detectStreams(onsets: OnsetData[]): OnsetData[] {
  const result: OnsetData[] = [];
  let i = 0;
  while (i < onsets.length) {
    const streamGroup = [onsets[i]];
    let j = i + 1;
    while (
      j < onsets.length &&
      (onsets[j].time - onsets[j - 1].time) * 1000 <= STREAM_TIME_GAP_MS &&
      Math.abs(onsets[j].strength - onsets[j - 1].strength) < 0.4
    ) {
      streamGroup.push(onsets[j]);
      j++;
    }
    if (streamGroup.length >= MIN_STREAM_SIZE) {
      const avgStrength =
        streamGroup.reduce((sum, o) => sum + o.strength, 0) / streamGroup.length;
      result.push({
        ...streamGroup[0],
        noteStyle: "stream",
        strength: Math.max(avgStrength, STRENGTH_THRESHOLD),
        subOnsets: streamGroup,
      });
    } else {
      result.push(...streamGroup);
    }
    i = j;
  }
  return result;
}

// Balanceia grupos para respeitar min/max, fundindo ou dividindo conforme necessário
function balanceGroups(
  groups: OnsetData[][],
  minSize: number,
  maxSize: number
): OnsetData[][] {
  const balanced: OnsetData[][] = [];
  let i = 0;

  while (i < groups.length) {
    let currentGroup = groups[i];

    if (currentGroup.length < minSize) {
      const prevGroup = balanced[balanced.length - 1];
      const nextGroup = groups[i + 1];

      const mergeWithPrevCost = prevGroup
        ? calculateDistance(
            prevGroup[prevGroup.length - 1],
            currentGroup[0]
          )
        : Infinity;
      const mergeWithNextCost = nextGroup
        ? calculateDistance(
            currentGroup[currentGroup.length - 1],
            nextGroup[0]
          )
        : Infinity;

      if (
        prevGroup &&
        prevGroup.length + currentGroup.length <= maxSize &&
        mergeWithPrevCost < mergeWithNextCost &&
        mergeWithPrevCost < GROUP_MERGE_THRESHOLD
      ) {
        prevGroup.push(...currentGroup);
      } else if (
        nextGroup &&
        currentGroup.length + nextGroup.length <= maxSize &&
        mergeWithNextCost < GROUP_MERGE_THRESHOLD
      ) {
        currentGroup.push(...nextGroup);
        groups.splice(i + 1, 1);
        balanced.push(currentGroup);
      } else {
        balanced.push(currentGroup);
      }
    } else {
      while (currentGroup.length > maxSize) {
        const chunk = currentGroup.slice(0, maxSize);
        balanced.push(chunk);
        currentGroup = currentGroup.slice(maxSize);
      }
      if (currentGroup.length > 0) {
        balanced.push(currentGroup);
      }
    }
    i++;
  }
  return balanced.filter((g) => g.length > 0);
}

// Algoritmo principal de agrupamento de onsets para notas jogáveis
export const createGroups = (
  onsets: OnsetData[],
  isMobile: boolean
): OnsetData[][] => {
  if (onsets.length === 0) return [];
  const { min: MIN_GROUP_SIZE, max: MAX_GROUP_SIZE } = getMinMax(isMobile);
  const sortedOnsets = [...onsets].sort((a, b) => a.time - b.time);
  if (sortedOnsets.length < MIN_GROUP_SIZE) {
    return [sortedOnsets];
  }

  // 1. Detecta streams (sequências rápidas)
  const processedOnsets = detectStreams(sortedOnsets);

  // 2. Calcula gap adaptativo para separar grupos de acordo com a densidade da música
  const adaptiveGap = calculateAdaptiveGap(processedOnsets);

  // 3. Agrupa onsets sequenciais respeitando o gap e o tamanho máximo
  const initialGroups: OnsetData[][] = [];
  let currentGroup: OnsetData[] = [];
  for (const onset of processedOnsets) {
    if (currentGroup.length === 0) {
      currentGroup.push(onset);
    } else {
      const lastOnset = currentGroup[currentGroup.length - 1];
      const timeDiff = (onset.time - lastOnset.time) * 1000;
      const strengthFactor =
        (onset.strength + lastOnset.strength) / 2 > STRENGTH_THRESHOLD
          ? 1.2
          : 1.0;
      const effectiveGap = adaptiveGap * strengthFactor;

      if (
        (timeDiff <= effectiveGap || onset.noteStyle === "stream") &&
        currentGroup.length < MAX_GROUP_SIZE
      ) {
        currentGroup.push(onset);
      } else {
        if (currentGroup.length > 0) {
          initialGroups.push(currentGroup);
        }
        currentGroup = [onset];
      }
    }
  }
  if (currentGroup.length > 0) {
    initialGroups.push(currentGroup);
  }

  // 4. Balanceia grupos finais para garantir min/max e evitar grupos pequenos
  return balanceGroups(initialGroups, MIN_GROUP_SIZE, MAX_GROUP_SIZE);
};
