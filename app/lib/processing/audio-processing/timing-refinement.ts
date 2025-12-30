import { OnsetData } from '../../types/game-canvas-types';

/**
 * Post-processing module for timing precision refinement
 *
 * This module implements advanced timing refinement techniques to improve
 * the accuracy of detected onsets by analyzing the original audio signal
 * and applying sub-frame precision corrections.
 */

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

  return onsets.map(onset => {
    // Get the precise timing using sub-frame interpolation
    const refinedTime = refineOnsetTiming(onset, audioData, sampleRate);

    // Adjust strength based on timing confidence
    const confidence = calculateTimingConfidence(onset, audioData, sampleRate);
    const adjustedStrength = onset.strength * (0.8 + 0.2 * confidence);

    return {
      ...onset,
      time: refinedTime,
      strength: adjustedStrength,
    };
  });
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
  const frameSize = 512;

  // Convert onset time to sample index
  const onsetSample = Math.floor(onset.time * sampleRate);

  // Extract window around the onset for analysis
  const windowStart = Math.max(0, onsetSample - frameSize);
  const windowEnd = Math.min(audioData.length, onsetSample + frameSize);
  const window = audioData.slice(windowStart, windowEnd);

  if (window.length < frameSize) {
    return onset.time; // Fallback to original timing
  }

  // Find the actual peak within the window using parabolic interpolation
  const peakIndex = findPeakWithInterpolation(window);
  const refinedSample = windowStart + peakIndex;
  const refinedTime = refinedSample / sampleRate;

  // Apply smoothing to avoid jitter
  const smoothingFactor = 0.7;
  return onset.time * (1 - smoothingFactor) + refinedTime * smoothingFactor;
}

/**
 * Finds peak index with parabolic interpolation for sub-sample precision
 */
function findPeakWithInterpolation(signal: Float32Array): number {
  let maxIndex = 0;
  let maxValue = 0;

  // Find the maximum value index
  for (let i = 0; i < signal.length; i++) {
    const absValue = Math.abs(signal[i]);
    if (absValue > maxValue) {
      maxValue = absValue;
      maxIndex = i;
    }
  }

  // Apply parabolic interpolation for sub-sample precision
  if (maxIndex > 0 && maxIndex < signal.length - 1) {
    const y1 = Math.abs(signal[maxIndex - 1]);
    const y2 = maxValue;
    const y3 = Math.abs(signal[maxIndex + 1]);

    // Parabolic interpolation formula
    const denominator = y1 - 2 * y2 + y3;
    if (Math.abs(denominator) > 1e-10) {
      const offset = (0.5 * (y1 - y3)) / denominator;
      return maxIndex + Math.max(-0.5, Math.min(0.5, offset));
    }
  }

  return maxIndex;
}

/**
 * Calculates timing confidence based on signal characteristics
 */
function calculateTimingConfidence(
  onset: OnsetData,
  audioData: Float32Array,
  sampleRate: number
): number {
  const frameSize = 256;
  const onsetSample = Math.floor(onset.time * sampleRate);

  // Extract small window around the onset
  const windowStart = Math.max(0, onsetSample - frameSize / 2);
  const windowEnd = Math.min(audioData.length, onsetSample + frameSize / 2);
  const window = audioData.slice(windowStart, windowEnd);

  if (window.length === 0) return 0.5;

  // Calculate signal-to-noise ratio in the window
  const signalLevel = calculateRMS(window);
  const noiseLevel = estimateNoiseLevel(audioData, onsetSample, sampleRate);
  const snr = signalLevel / (noiseLevel + 1e-10);

  // Map SNR to confidence (0-1 range)
  const confidence = Math.min(1, Math.max(0, Math.log10(snr + 1) / 3));

  return confidence;
}

/**
 * Calculates RMS (Root Mean Square) of a signal
 */
function calculateRMS(signal: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < signal.length; i++) {
    sum += signal[i] * signal[i];
  }
  return Math.sqrt(sum / signal.length);
}

/**
 * Estimates noise level from surrounding audio
 */
function estimateNoiseLevel(
  audioData: Float32Array,
  onsetSample: number,
  sampleRate: number
): number {
  const windowSize = Math.floor(0.1 * sampleRate); // 100ms window
  const lookBehind = Math.max(0, onsetSample - windowSize);
  const lookAhead = Math.min(audioData.length, onsetSample + windowSize);

  // Sample noise from before and after the onset
  const noiseWindow = [];

  // Sample from before onset (avoiding the onset itself)
  for (
    let i = lookBehind;
    i < Math.min(lookBehind + windowSize / 2, onsetSample - 10);
    i++
  ) {
    noiseWindow.push(audioData[i]);
  }

  // Sample from after onset
  for (
    let i = Math.max(onsetSample + 10, lookAhead - windowSize / 2);
    i < lookAhead;
    i++
  ) {
    noiseWindow.push(audioData[i]);
  }

  if (noiseWindow.length === 0) return 0.001;

  return calculateRMS(new Float32Array(noiseWindow));
}
