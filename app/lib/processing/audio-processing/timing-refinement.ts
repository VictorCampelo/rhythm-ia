import { OnsetData } from '../../types/game-canvas-types';

// Constants for timing refinement
const FRAME_SIZE_LARGE = 512;
const FRAME_SIZE_SMALL = 256;
const NOISE_WINDOW_DURATION = 0.1; // 100ms
const ONSET_BUFFER_SAMPLES = 10;
const MIN_NOISE_LEVEL = 0.001;
const INTERPOLATION_EPSILON = 1e-10;
const INTERPOLATION_CLAMP = 0.5;
const SMOOTHING_FACTOR = 0.7;
const CONFIDENCE_BASE = 0.8;
const CONFIDENCE_RANGE = 0.2;
const SNR_LOG_DIVISOR = 3;

/**
 * Refines timing precision of detected onsets using cross-correlation
 * and sub-frame interpolation techniques
 */
export function refineTimingPrecision(
  onsets: OnsetData[],
  audioData: Float32Array,
  sampleRate: number
): OnsetData[] {
  if (onsets.length === 0) return onsets;

  return onsets.map(onset => refineOnset(onset, audioData, sampleRate));
}

/**
 * Refines a single onset with timing and strength adjustments
 */
function refineOnset(
  onset: OnsetData,
  audioData: Float32Array,
  sampleRate: number
): OnsetData {
  const refinedTime = refineOnsetTiming(onset, audioData, sampleRate);
  const confidence = calculateTimingConfidence(onset, audioData, sampleRate);
  const adjustedStrength =
    onset.strength * (CONFIDENCE_BASE + CONFIDENCE_RANGE * confidence);

  return {
    ...onset,
    time: refinedTime,
    strength: adjustedStrength,
  };
}

/**
 * Refines individual onset timing using parabolic interpolation
 * around the detected peak for sub-frame precision
 */
function refineOnsetTiming(
  onset: OnsetData,
  audioData: Float32Array,
  sampleRate: number
): number {
  const onsetSample = Math.floor(onset.time * sampleRate);
  const window = extractWindow(audioData, onsetSample, FRAME_SIZE_LARGE);

  if (window.data.length < FRAME_SIZE_LARGE) {
    return onset.time;
  }

  const peakIndex = findPeakWithInterpolation(window.data);
  const refinedSample = window.start + peakIndex;
  const refinedTime = refinedSample / sampleRate;

  return lerp(onset.time, refinedTime, SMOOTHING_FACTOR);
}

/**
 * Extracts a window of audio data centered around a sample index
 */
function extractWindow(
  audioData: Float32Array,
  centerSample: number,
  frameSize: number
): { data: Float32Array; start: number } {
  const start = Math.max(0, centerSample - frameSize);
  const end = Math.min(audioData.length, centerSample + frameSize);

  return {
    data: audioData.slice(start, end),
    start,
  };
}

/**
 * Linear interpolation between two values
 */
function lerp(a: number, b: number, t: number): number {
  return a * (1 - t) + b * t;
}

/**
 * Finds peak index with parabolic interpolation for sub-sample precision
 */
function findPeakWithInterpolation(signal: Float32Array): number {
  const { index: maxIndex, value: maxValue } = findAbsoluteMax(signal);

  if (!canInterpolate(maxIndex, signal.length)) {
    return maxIndex;
  }

  const offset = calculateParabolicOffset(
    Math.abs(signal[maxIndex - 1]),
    maxValue,
    Math.abs(signal[maxIndex + 1])
  );

  return maxIndex + offset;
}

/**
 * Finds the index and value of the maximum absolute value in a signal
 */
function findAbsoluteMax(signal: Float32Array): {
  index: number;
  value: number;
} {
  let maxIndex = 0;
  let maxValue = 0;

  for (let i = 0; i < signal.length; i++) {
    const absValue = Math.abs(signal[i]);
    if (absValue > maxValue) {
      maxValue = absValue;
      maxIndex = i;
    }
  }

  return { index: maxIndex, value: maxValue };
}

/**
 * Checks if parabolic interpolation is possible at the given index
 */
function canInterpolate(index: number, length: number): boolean {
  return index > 0 && index < length - 1;
}

/**
 * Calculates parabolic interpolation offset for sub-sample precision
 */
function calculateParabolicOffset(y1: number, y2: number, y3: number): number {
  const denominator = y1 - 2 * y2 + y3;

  if (Math.abs(denominator) <= INTERPOLATION_EPSILON) {
    return 0;
  }

  const offset = (0.5 * (y1 - y3)) / denominator;
  return clamp(offset, -INTERPOLATION_CLAMP, INTERPOLATION_CLAMP);
}

/**
 * Clamps a value between min and max
 */
function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Calculates timing confidence based on signal-to-noise ratio
 */
function calculateTimingConfidence(
  onset: OnsetData,
  audioData: Float32Array,
  sampleRate: number
): number {
  const onsetSample = Math.floor(onset.time * sampleRate);
  const window = extractWindow(audioData, onsetSample, FRAME_SIZE_SMALL / 2);

  if (window.data.length === 0) {
    return 0.5;
  }

  const signalLevel = calculateRMS(window.data);
  const noiseLevel = estimateNoiseLevel(audioData, onsetSample, sampleRate);
  const snr = signalLevel / (noiseLevel + INTERPOLATION_EPSILON);

  return clamp(Math.log10(snr + 1) / SNR_LOG_DIVISOR, 0, 1);
}

/**
 * Calculates RMS (Root Mean Square) of a signal
 */
function calculateRMS(signal: Float32Array): number {
  if (signal.length === 0) return 0;

  let sum = 0;
  for (let i = 0; i < signal.length; i++) {
    sum += signal[i] * signal[i];
  }

  return Math.sqrt(sum / signal.length);
}

/**
 * Estimates noise level from surrounding audio regions
 */
function estimateNoiseLevel(
  audioData: Float32Array,
  onsetSample: number,
  sampleRate: number
): number {
  const windowSize = Math.floor(NOISE_WINDOW_DURATION * sampleRate);
  const halfWindow = Math.floor(windowSize / 2);

  const beforeSamples = collectNoiseSamples(
    audioData,
    Math.max(0, onsetSample - windowSize),
    onsetSample - ONSET_BUFFER_SAMPLES,
    halfWindow
  );

  const afterSamples = collectNoiseSamples(
    audioData,
    onsetSample + ONSET_BUFFER_SAMPLES,
    Math.min(audioData.length, onsetSample + windowSize),
    halfWindow
  );

  const allSamples = [...beforeSamples, ...afterSamples];

  if (allSamples.length === 0) {
    return MIN_NOISE_LEVEL;
  }

  return calculateRMS(new Float32Array(allSamples));
}

/**
 * Collects noise samples from a specified range
 */
function collectNoiseSamples(
  audioData: Float32Array,
  start: number,
  end: number,
  maxSamples: number
): number[] {
  const samples: number[] = [];
  const safeStart = Math.max(0, start);
  const safeEnd = Math.min(audioData.length, end);
  const sampleCount = Math.min(maxSamples, safeEnd - safeStart);

  for (let i = 0; i < sampleCount; i++) {
    const index = safeStart + i;
    if (index < safeEnd) {
      samples.push(audioData[index]);
    }
  }

  return samples;
}
