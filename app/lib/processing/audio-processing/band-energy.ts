const ZERO_ENERGY = 0;
const MIN_INDEX = 0;
const MIN_BAND_SIZE = 1;
const FREQUENCY_WEIGHT_BASE = 1;
const FREQUENCY_WEIGHT_MULTIPLIER = 0.5; // Increased for better frequency discrimination
const ENERGY_SMOOTHING_FACTOR = 0.15; // Balanced for stability and responsiveness
const MIN_ENERGY_THRESHOLD = 5e-11; // Lower threshold for better sensitivity
const PEAK_WEIGHT = 0.25; // Weight for peak contribution to energy

// A-weighting approximation coefficients for perceptual weighting
const A_WEIGHT_LOW_BOOST = 0.6;
const A_WEIGHT_MID_LOW = 0.8;
const A_WEIGHT_MID = 1.0;
const A_WEIGHT_MID_HIGH = 1.1; // Slight boost in presence range (2-5kHz equivalent)
const A_WEIGHT_HIGH = 0.85;
const A_WEIGHT_VERY_HIGH = 0.7;

// Perceptual weighting based on human hearing (improved A-weighting approximation)
const getPerceptualWeight = (frequency: number, sampleRate: number): number => {
  const nyquist = sampleRate / 2;
  const normalizedFreq = frequency / nyquist;

  // Enhanced perceptual curve based on A-weighting characteristics
  if (normalizedFreq < 0.05) {
    // Very low frequencies - significant roll-off
    return A_WEIGHT_LOW_BOOST * (0.5 + normalizedFreq * 10);
  } else if (normalizedFreq < 0.15) {
    // Low frequencies - gradual boost
    return A_WEIGHT_LOW_BOOST + (normalizedFreq - 0.05) * 2;
  } else if (normalizedFreq < 0.35) {
    // Lower-mid frequencies
    return A_WEIGHT_MID_LOW + (normalizedFreq - 0.15) * 1;
  } else if (normalizedFreq < 0.55) {
    // Mid frequencies - flat response with slight presence boost
    return A_WEIGHT_MID + (normalizedFreq - 0.35) * 0.5;
  } else if (normalizedFreq < 0.7) {
    // Upper-mid frequencies - presence range boost
    return A_WEIGHT_MID_HIGH;
  } else if (normalizedFreq < 0.85) {
    // High frequencies - gradual roll-off
    return A_WEIGHT_HIGH - (normalizedFreq - 0.7) * 0.3;
  } else {
    // Very high frequencies - more roll-off
    return A_WEIGHT_VERY_HIGH - (normalizedFreq - 0.85) * 0.5;
  }
};

// Spectral centroid calculation for band characterization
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

  return magnitudeSum > 0 ? weightedSum / magnitudeSum : (start + end) / 2;
};

export const calculateBandEnergy = (
  frame: Float32Array,
  start: number,
  end: number,
  sampleRate: number = 44100
): number => {
  if (start >= end || start < MIN_INDEX || end < MIN_INDEX) return ZERO_ENERGY;
  if (start >= frame.length) return ZERO_ENERGY;

  const safeStart = Math.max(start, MIN_INDEX);
  const safeEnd = Math.min(end, frame.length);
  const bandSize = safeEnd - safeStart;

  if (bandSize < MIN_BAND_SIZE) return ZERO_ENERGY;

  let energy = ZERO_ENERGY;
  let maxSample = ZERO_ENERGY;
  let peakCount = 0;

  // Calculate spectral centroid for adaptive weighting
  const centroid = calculateSpectralCentroid(frame, safeStart, safeEnd);
  const centroidWeight =
    1 + (Math.abs(centroid - (safeStart + safeEnd) / 2) / bandSize) * 0.2;

  for (let i = safeStart; i < safeEnd; i++) {
    const sample = Math.abs(frame[i]);
    const binFrequency = (i / frame.length) * sampleRate;
    const perceptualWeight = getPerceptualWeight(binFrequency, sampleRate);

    // Progressive frequency weight with diminishing returns
    const freqRatio = i / frame.length;
    const frequencyWeight =
      FREQUENCY_WEIGHT_BASE +
      Math.sqrt(freqRatio) * FREQUENCY_WEIGHT_MULTIPLIER;

    // Distance from centroid affects weight (emphasize spectral peaks)
    const centroidDistance = Math.abs(i - centroid) / bandSize;
    const centroidFactor = 1 + (1 - centroidDistance) * 0.15;

    // Combine weights with centroid influence
    const combinedWeight =
      frequencyWeight * perceptualWeight * centroidFactor * centroidWeight;
    const weightedSample = sample * sample * combinedWeight;

    energy += weightedSample;

    // Track peaks for transient detection
    if (sample > maxSample * 0.8) {
      peakCount++;
    }
    maxSample = Math.max(maxSample, sample);
  }

  // Normalize by band size with peak density consideration
  const peakDensity = peakCount / bandSize;
  const densityBoost = 1 + peakDensity * 0.1;

  const normalizedEnergy = (energy / bandSize) * densityBoost;

  // Blend RMS energy with peak energy for better transient response
  const peakEnergy = maxSample * maxSample;
  const smoothedEnergy =
    normalizedEnergy * (1 - ENERGY_SMOOTHING_FACTOR - PEAK_WEIGHT) +
    peakEnergy * ENERGY_SMOOTHING_FACTOR +
    Math.sqrt(normalizedEnergy * peakEnergy) * PEAK_WEIGHT;

  return smoothedEnergy < MIN_ENERGY_THRESHOLD ? ZERO_ENERGY : smoothedEnergy;
};
