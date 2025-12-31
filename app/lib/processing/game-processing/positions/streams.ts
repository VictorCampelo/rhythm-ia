import { GenerationSettings, OnsetData } from '@/lib/types/game-canvas-types';

export const STREAM_TIME_GAP_MS = 100;
export const MIN_STREAM_SIZE = 2;
export const STRENGTH_THRESHOLD = 0.25;

export function detectStreams(
  onsets: OnsetData[],
  settings: GenerationSettings
): OnsetData[] {
  const result: OnsetData[] = [];
  let i = 0;

  const streamTimeGap =
    STREAM_TIME_GAP_MS * Math.min(1.5, settings.maxTimeGapMs / 400);
  const minStreamSize = Math.max(
    2,
    Math.min(4, Math.round(MIN_STREAM_SIZE * (settings.minGroupSize / 2)))
  );
  const strengthThreshold = STRENGTH_THRESHOLD;

  while (i < onsets.length) {
    const streamGroup = [onsets[i]];
    let j = i + 1;
    while (
      j < onsets.length &&
      (onsets[j].time - onsets[j - 1].time) * 1000 <= streamTimeGap &&
      Math.abs(onsets[j].strength - onsets[j - 1].strength) < 0.4
    ) {
      streamGroup.push(onsets[j]);
      j++;
    }
    if (streamGroup.length >= minStreamSize) {
      const avgStrength =
        streamGroup.reduce((sum, o) => sum + o.strength, 0) /
        streamGroup.length;
      result.push({
        ...streamGroup[0],
        noteStyle: 'stream',
        strength: Math.max(avgStrength, strengthThreshold),
        subOnsets: streamGroup,
      });
    } else {
      result.push(...streamGroup);
    }
    i = j;
  }
  return result;
}
