// === Energy Constants ===
const ZERO_ENERGY = 0;
const MIN_INDEX = 0;
const MIN_BAND_SIZE = 1;
const MIN_ENERGY_THRESHOLD = 5e-11;

// === Frequency Weighting Constants ===
const FREQUENCY_WEIGHT_BASE = 1;
const FREQUENCY_WEIGHT_MULTIPLIER = 0.5;

// === Energy Calculation Constants ===
const ENERGY_SMOOTHING_FACTOR = 0.15;
const PEAK_WEIGHT = 0.25;
const PEAK_THRESHOLD_RATIO = 0.8;

// === Centroid Constants ===
const CENTROID_INFLUENCE = 0.15;
const CENTROID_WEIGHT_FACTOR = 0.2;

// === Peak Density Constants ===
const PEAK_DENSITY_BOOST = 0.1;

// === A-Weighting Coefficients ===
const A_WEIGHT = {
  LOW_BOOST: 0.6,
  MID_LOW: 0.8,
  MID: 1.0,
  MID_HIGH: 1.1,
  HIGH: 0.85,
  VERY_HIGH: 0.7,
} as const;

// === Frequency Band Boundaries (normalized) ===
const FREQ_BAND = {
  VERY_LOW: 0.05,
  LOW: 0.15,
  MID_LOW: 0.35,
  MID: 0.55,
  MID_HIGH: 0.7,
  HIGH: 0.85,
} as const;

const calculateVeryLowWeight = (normalizedFreq: number): number =>
  A_WEIGHT.LOW_BOOST * (0.5 + normalizedFreq * 10);

const calculateLowWeight = (normalizedFreq: number): number =>
  A_WEIGHT.LOW_BOOST + (normalizedFreq - FREQ_BAND.VERY_LOW) * 2;

const calculateMidLowWeight = (normalizedFreq: number): number =>
  A_WEIGHT.MID_LOW + (normalizedFreq - FREQ_BAND.LOW) * 1;

const calculateMidWeight = (normalizedFreq: number): number =>
  A_WEIGHT.MID + (normalizedFreq - FREQ_BAND.MID_LOW) * 0.5;

const calculateHighWeight = (normalizedFreq: number): number =>
  A_WEIGHT.HIGH - (normalizedFreq - FREQ_BAND.MID_HIGH) * 0.3;

const calculateVeryHighWeight = (normalizedFreq: number): number =>
  A_WEIGHT.VERY_HIGH - (normalizedFreq - FREQ_BAND.HIGH) * 0.5;

const getPerceptualWeight = (frequency: number, sampleRate: number): number => {
  const nyquist = sampleRate / 2;
  const normalizedFreq = frequency / nyquist;

  if (normalizedFreq < FREQ_BAND.VERY_LOW) {
    return calculateVeryLowWeight(normalizedFreq);
  }
  if (normalizedFreq < FREQ_BAND.LOW) {
    return calculateLowWeight(normalizedFreq);
  }
  if (normalizedFreq < FREQ_BAND.MID_LOW) {
    return calculateMidLowWeight(normalizedFreq);
  }
  if (normalizedFreq < FREQ_BAND.MID) {
    return calculateMidWeight(normalizedFreq);
  }
  if (normalizedFreq < FREQ_BAND.MID_HIGH) {
    return A_WEIGHT.MID_HIGH;
  }
  if (normalizedFreq < FREQ_BAND.HIGH) {
    return calculateHighWeight(normalizedFreq);
  }
  return calculateVeryHighWeight(normalizedFreq);
};

const calculateSpectralCentroid = (
  frame: Float32Array,
  start: number,
  end: number
): number => {
  let weightedSum = 0;
  let magnitudeSum = 0;

  for (let i = start; i < end; i++) {
    const magnitude = Math.abs(frame[i]);
    weightedSum += i * magnitude;
    magnitudeSum += magnitude;
  }

  const midpoint = (start + end) / 2;
  return magnitudeSum > 0 ? weightedSum / magnitudeSum : midpoint;
};

const isValidBandRange = (
  start: number,
  end: number,
  frameLength: number
): boolean => {
  if (start >= end) return false;
  if (start < MIN_INDEX || end < MIN_INDEX) return false;
  if (start >= frameLength) return false;
  return true;
};

const calculateCombinedWeight = (
  binIndex: number,
  frameLength: number,
  sampleRate: number,
  centroid: number,
  bandSize: number,
  centroidWeight: number
): number => {
  const binFrequency = (binIndex / frameLength) * sampleRate;
  const perceptualWeight = getPerceptualWeight(binFrequency, sampleRate);

  const freqRatio = binIndex / frameLength;
  const frequencyWeight =
    FREQUENCY_WEIGHT_BASE + Math.sqrt(freqRatio) * FREQUENCY_WEIGHT_MULTIPLIER;

  const centroidDistance = Math.abs(binIndex - centroid) / bandSize;
  const centroidFactor = 1 + (1 - centroidDistance) * CENTROID_INFLUENCE;

  return frequencyWeight * perceptualWeight * centroidFactor * centroidWeight;
};

const calculateBandMetrics = (
  frame: Float32Array,
  safeStart: number,
  safeEnd: number,
  sampleRate: number,
  centroid: number,
  centroidWeight: number,
  settings?: any
): { energy: number; maxSample: number; peakCount: number } => {
  const peakRatio = settings?.peakWeight ?? PEAK_THRESHOLD_RATIO;
  const bandSize = safeEnd - safeStart;
  let energy = ZERO_ENERGY;
  let maxSample = ZERO_ENERGY;
  let peakCount = 0;

  for (let i = safeStart; i < safeEnd; i++) {
    const sample = Math.abs(frame[i]);
    const combinedWeight = calculateCombinedWeight(
      i,
      frame.length,
      sampleRate,
      centroid,
      bandSize,
      centroidWeight
    );

    energy += sample * sample * combinedWeight;

    if (sample > maxSample * peakRatio) {
      peakCount++;
    }
    maxSample = Math.max(maxSample, sample);
  }

  return { energy, maxSample, peakCount };
};

const calculateSmoothedEnergy = (
  normalizedEnergy: number,
  peakEnergy: number,
  settings?: any
): number => {
  const smooth = settings?.smoothFactor ?? ENERGY_SMOOTHING_FACTOR;
  const peakW = settings?.peakWeight ?? PEAK_WEIGHT;
  const rmsWeight = 1 - smooth - peakW;
  const geometricMean = Math.sqrt(normalizedEnergy * peakEnergy);

  return (
    normalizedEnergy * rmsWeight + peakEnergy * smooth + geometricMean * peakW
  );
};

export const calculateBandEnergy = (
  frame: Float32Array,
  start: number,
  end: number,
  sampleRate: number = 44100,
  settings?: any
): number => {
  if (!isValidBandRange(start, end, frame.length)) {
    return ZERO_ENERGY;
  }

  const safeStart = Math.max(start, MIN_INDEX);
  const safeEnd = Math.min(end, frame.length);
  const bandSize = safeEnd - safeStart;

  if (bandSize < MIN_BAND_SIZE) {
    return ZERO_ENERGY;
  }

  const centroid = calculateSpectralCentroid(frame, safeStart, safeEnd);
  const bandMidpoint = (safeStart + safeEnd) / 2;
  const centroidWeight =
    1 + (Math.abs(centroid - bandMidpoint) / bandSize) * CENTROID_WEIGHT_FACTOR;

  const { energy, maxSample, peakCount } = calculateBandMetrics(
    frame,
    safeStart,
    safeEnd,
    sampleRate,
    centroid,
    centroidWeight,
    settings
  );

  const peakDensity = peakCount / bandSize;
  const densityBoost = 1 + peakDensity * PEAK_DENSITY_BOOST;
  const normalizedEnergy = (energy / bandSize) * densityBoost;

  const peakEnergy = maxSample * maxSample;
  const smoothedEnergy = calculateSmoothedEnergy(
    normalizedEnergy,
    peakEnergy,
    settings
  );

  return smoothedEnergy < MIN_ENERGY_THRESHOLD ? ZERO_ENERGY : smoothedEnergy;
};
