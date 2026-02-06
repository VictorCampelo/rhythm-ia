import { GenerationSettings } from '../../types/game-canvas-types';
import { calculateBandEnergy } from './band-energy';
import {
  BASS_BAND_END_RATIO,
  FRAME_SIZE,
  MID_BAND_END_RATIO,
  TREBLE_BAND_END_RATIO,
} from './constants';

/**
 * Calcula a Root Mean Square (RMS) de um frame de áudio
 */
export function getRMS(frame: Float32Array): number {
  let sum = 0;
  let i = 0;
  const l = frame.length;
  for (; i < l; ++i) sum += frame[i] * frame[i];
  return Math.sqrt(sum / l);
}

/**
 * Calcula o spectral flux entre dois frames
 */
export function getSpectralFlux(
  current: Float32Array,
  previous: Float32Array
): number {
  let flux = 0;
  let i = 0;
  const l = Math.min(current.length, previous.length);
  for (; i < l; ++i) {
    const diff = current[i] - previous[i];
    if (diff > 0) flux += diff;
  }
  return flux / l;
}

/**
 * Calcula o spectral centroid de um frame
 */
export function getSpectralCentroid(frame: Float32Array): number {
  let weightedSum = 0;
  let magnitudeSum = 0;
  let i = 1;
  const l = frame.length;
  for (; i < l; ++i) {
    const mag = Math.abs(frame[i]);
    weightedSum += i * mag;
    magnitudeSum += mag;
  }
  return magnitudeSum > 0 ? weightedSum / magnitudeSum : 0;
}

/**
 * Calcula as proporções de energia nas bandas de frequência (bass, mid, treble)
 */
export function getBandRatios(
  frame: Float32Array,
  settings?: GenerationSettings,
  sampleRate: number = 44100
): {
  bass: number;
  mid: number;
  treble: number;
} {
  const bassEnd = Math.floor(
    FRAME_SIZE * (settings?.bassEnd ?? BASS_BAND_END_RATIO)
  );
  const midEnd = Math.floor(
    FRAME_SIZE * (settings?.midEnd ?? MID_BAND_END_RATIO)
  );
  const trebleEnd = Math.floor(
    FRAME_SIZE * (settings?.trebleEnd ?? TREBLE_BAND_END_RATIO)
  );
  const bass = calculateBandEnergy(frame, 0, bassEnd, sampleRate, settings);
  const mid = calculateBandEnergy(frame, bassEnd, midEnd, sampleRate, settings);
  const treble = calculateBandEnergy(
    frame,
    midEnd,
    trebleEnd,
    sampleRate,
    settings
  );
  const total = bass + mid + treble;
  if (total === 0) return { bass: 0, mid: 0, treble: 0 };
  return { bass: bass / total, mid: mid / total, treble: treble / total };
}
