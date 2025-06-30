import { OnsetData } from "../shared/types";

const MIN_MOBILE_GROUP_SIZE = 2;
const MAX_MOBILE_GROUP_SIZE = 6;
const MIN_DESKTOP_GROUP_SIZE = 2;
const MAX_DESKTOP_GROUP_SIZE = 8;
const TIME_WEIGHT = 0.7;
const STRENGTH_WEIGHT = 0.2;
const PATTERN_WEIGHT = 0.1;
const TIME_SCALE_FACTOR = 1000;
const TIME_NORMALIZATION_FACTOR = 600;
const MAX_TIME_GAP_MS = 400;
const STREAM_TIME_GAP_MS = 120;
const MIN_STREAM_SIZE = 3;
const STRENGTH_THRESHOLD = 0.3;
const ADAPTIVE_GAP_MULTIPLIER = 1.2;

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
  const median = intervals[Math.floor(intervals.length / 2)];
  return Math.min(MAX_TIME_GAP_MS, median * ADAPTIVE_GAP_MULTIPLIER);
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
      (onsets[j].time - onsets[j - 1].time) * 1000 <= STREAM_TIME_GAP_MS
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
  for (const group of groups) {
    if (group.length < minSize) {
      const lastGroup = balanced[balanced.length - 1];
      if (lastGroup && lastGroup.length + group.length <= maxSize) {
        lastGroup.push(...group);
      } else if (group.length > 0) {
        balanced.push(group);
      }
    } else if (group.length > maxSize) {
      for (let i = 0; i < group.length; i += maxSize) {
        const chunk = group.slice(i, i + maxSize);
        if (chunk.length >= minSize || i === 0) {
          balanced.push(chunk);
        } else {
          const lastGroup = balanced[balanced.length - 1];
          if (lastGroup && lastGroup.length + chunk.length <= maxSize) {
            lastGroup.push(...chunk);
          }
        }
      }
    } else {
      balanced.push(group);
    }
  }
  return balanced.filter((group) => group.length >= minSize);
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
        Math.min(onset.strength, lastOnset.strength) > STRENGTH_THRESHOLD
          ? 1.1
          : 1.0;
      const effectiveGap = adaptiveGap * strengthFactor;
      if (timeDiff <= effectiveGap && currentGroup.length < MAX_GROUP_SIZE) {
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
