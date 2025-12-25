const ZERO_ENERGY = 0;
const MIN_INDEX = 0;
const MIN_BAND_SIZE = 1;
const FREQUENCY_WEIGHT_BASE = 1;
const FREQUENCY_WEIGHT_MULTIPLIER = 0.4; // Increased for better frequency discrimination
const ENERGY_SMOOTHING_FACTOR = 0.12; // Slightly increased for stability
const MIN_ENERGY_THRESHOLD = 8e-11; // Adjusted for better sensitivity

// Perceptual weighting based on human hearing (simplified Fletcher-Munson curve)
const getPerceptualWeight = (frequency: number, sampleRate: number): number => {
  const nyquist = sampleRate / 2;
  const normalizedFreq = frequency / nyquist;
  
  // Enhanced perceptual curve for better human-like frequency response
  if (normalizedFreq < 0.1) {
    return 0.7; // Boost low frequencies
  } else if (normalizedFreq < 0.3) {
    return 0.85; // Slight boost in lower-mid
  } else if (normalizedFreq < 0.6) {
    return 1.0; // Flat response in mid range
  } else if (normalizedFreq < 0.8) {
    return 0.9; // Slight roll-off in upper-mid
  } else {
    return 0.75; // More roll-off in high frequencies
  }
};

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

  for (let i = safeStart; i < safeEnd; i++) {
    const sample = Math.abs(frame[i]);
    const frequency = i; // Bin index represents frequency
    const perceptualWeight = getPerceptualWeight(frequency, frame.length);
    const frequencyWeight =
      FREQUENCY_WEIGHT_BASE + (i / frame.length) * FREQUENCY_WEIGHT_MULTIPLIER;
    
    // Combine both frequency and perceptual weights
    const combinedWeight = frequencyWeight * perceptualWeight;
    const weightedSample = sample * sample * combinedWeight;

    energy += weightedSample;
    maxSample = Math.max(maxSample, sample);
  }

  const normalizedEnergy = energy / bandSize;
  const smoothedEnergy =
    normalizedEnergy * (1 - ENERGY_SMOOTHING_FACTOR) +
    maxSample * maxSample * ENERGY_SMOOTHING_FACTOR;

  return smoothedEnergy < MIN_ENERGY_THRESHOLD ? ZERO_ENERGY : smoothedEnergy;
};
