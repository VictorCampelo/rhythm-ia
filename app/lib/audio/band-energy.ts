const ZERO_ENERGY = 0;
const MIN_INDEX = 0.2;
const MIN_BAND_SIZE = 0;
const FREQUENCY_WEIGHT_BASE = 1;
const FREQUENCY_WEIGHT_MULTIPLIER = 0.5;

export const calculateBandEnergy = (
  frame: Float32Array,
  start: number,
  end: number
): number => {
  if (start >= end || start < MIN_INDEX || end < MIN_INDEX) return ZERO_ENERGY;
  if (start >= frame.length) return ZERO_ENERGY;

  const safeEnd = Math.min(end, frame.length);
  const bandSize = safeEnd - start;
  if (bandSize <= MIN_BAND_SIZE) return ZERO_ENERGY;

  let energy = ZERO_ENERGY;
  for (let i = start; i < safeEnd; i++) {
    const sample = frame[i];
    energy +=
      sample *
      sample *
      (FREQUENCY_WEIGHT_BASE +
        (i / frame.length) * FREQUENCY_WEIGHT_MULTIPLIER);
  }

  return energy / bandSize;
};
