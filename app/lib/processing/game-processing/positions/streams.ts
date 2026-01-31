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

  // Apply flowStrength to adjust stream time gap sensitivity
  const baseStreamTimeGap =
    STREAM_TIME_GAP_MS * Math.min(1.5, settings.maxTimeGapMs / 400);
  const streamTimeGap = baseStreamTimeGap * (1 + settings.flowStrength);

  const minStreamSize = Math.max(
    2,
    Math.min(4, Math.round(MIN_STREAM_SIZE * (settings.minGroupSize / 2)))
  );

  // Apply flowDamping to strength threshold - higher damping = more strict
  const strengthThreshold =
    STRENGTH_THRESHOLD * (1 + settings.flowDamping * 0.5);

  // Use groupAngleCosineThreshold to determine strength similarity tolerance
  const strengthSimilarityTolerance =
    0.4 * (1 - settings.groupAngleCosineThreshold);

  while (i < onsets.length) {
    const streamGroup = [onsets[i]];
    let j = i + 1;
    while (
      j < onsets.length &&
      (onsets[j].time - onsets[j - 1].time) * 1000 <= streamTimeGap &&
      Math.abs(onsets[j].strength - onsets[j - 1].strength) <
        strengthSimilarityTolerance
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
