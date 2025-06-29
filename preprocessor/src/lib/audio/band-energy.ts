const ZERO_ENERGY = 0;
const MIN_INDEX = 0;
const MIN_BAND_SIZE = 1;
const FREQUENCY_WEIGHT_BASE = 1;
const FREQUENCY_WEIGHT_MULTIPLIER = 0.5;
const ENERGY_SMOOTHING_FACTOR = 0.05;
const MIN_ENERGY_THRESHOLD = 1e-12;
const SENSITIVITY_BOOST = 2.5;

export const calculateBandEnergy = (
  frame: Float32Array,
  start: number,
  end: number
): number => {
  if (start >= end || start < MIN_INDEX || end < MIN_INDEX) return ZERO_ENERGY;
  if (start >= frame.length) return ZERO_ENERGY;

  const safeStart = Math.max(start, MIN_INDEX);
  const safeEnd = Math.min(end, frame.length);
  const bandSize = safeEnd - safeStart;

  if (bandSize < MIN_BAND_SIZE) return ZERO_ENERGY;

  let energy = ZERO_ENERGY;
  let maxSample = ZERO_ENERGY;
  const frameLength = frame.length;
  const invFrameLength = 1 / frameLength;

  for (let i = safeStart; i < safeEnd; i++) {
    const sample = Math.abs(frame[i]);
    const frequencyWeight =
      FREQUENCY_WEIGHT_BASE + i * invFrameLength * FREQUENCY_WEIGHT_MULTIPLIER;
    const weightedSample = sample * sample * frequencyWeight;

    energy += weightedSample;
    maxSample = Math.max(maxSample, sample);
  }

  const normalizedEnergy = energy / bandSize;
  const smoothedEnergy =
    normalizedEnergy * (1 - ENERGY_SMOOTHING_FACTOR) +
    maxSample * maxSample * ENERGY_SMOOTHING_FACTOR;

  const boostedEnergy = smoothedEnergy * SENSITIVITY_BOOST;

  return boostedEnergy < MIN_ENERGY_THRESHOLD ? ZERO_ENERGY : boostedEnergy;
};
