import FFT from 'fft.js';
import { GenerationSettings } from '../../types/game-canvas-types';
import {
  BASS_BAND_END_RATIO,
  FRAME_SIZE,
  MID_BAND_END_RATIO,
  TREBLE_BAND_END_RATIO,
} from './constants';

const SPECTRUM_SIZE = FRAME_SIZE / 2 + 1;
const MIN_SPECTRUM_SUM = 1e-8;
const hannWindow = createHannWindow(FRAME_SIZE);
const fft = new FFT(FRAME_SIZE);

export interface FrameAnalysis {
  rms: number;
  flux: number;
  centroid: number;
  bass: number;
  mid: number;
  treble: number;
  spectrum: Float32Array;
}

function createHannWindow(size: number): Float32Array {
  const window = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    window[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (size - 1)));
  }
  return window;
}

function clampBin(index: number): number {
  return Math.max(0, Math.min(SPECTRUM_SIZE - 1, index));
}

function buildSpectrum(frame: Float32Array): Float32Array {
  const windowed = new Float32Array(FRAME_SIZE);
  const limit = Math.min(frame.length, FRAME_SIZE);

  for (let i = 0; i < limit; i++) {
    windowed[i] = frame[i] * hannWindow[i];
  }

  const complexSpectrum = fft.createComplexArray();
  fft.realTransform(complexSpectrum, windowed);
  fft.completeSpectrum(complexSpectrum);

  const magnitudes = new Float32Array(SPECTRUM_SIZE);
  for (let i = 0; i < SPECTRUM_SIZE; i++) {
    const real = complexSpectrum[i * 2];
    const imaginary = complexSpectrum[i * 2 + 1];
    magnitudes[i] = Math.hypot(real, imaginary);
  }

  return magnitudes;
}

function calculateSpectralFluxFromSpectrum(
  currentSpectrum: Float32Array,
  previousSpectrum?: Float32Array
): number {
  if (!previousSpectrum || previousSpectrum.length !== currentSpectrum.length) {
    return 0;
  }

  let flux = 0;
  const length = currentSpectrum.length;
  for (let i = 0; i < length; i++) {
    const diff =
      Math.log1p(currentSpectrum[i]) - Math.log1p(previousSpectrum[i] || 0);
    if (diff > 0) {
      flux += diff;
    }
  }

  return flux / length;
}

function calculateSpectralCentroidFromSpectrum(
  spectrum: Float32Array
): number {
  let weightedSum = 0;
  let magnitudeSum = 0;

  for (let i = 1; i < spectrum.length; i++) {
    const magnitude = spectrum[i];
    weightedSum += i * magnitude;
    magnitudeSum += magnitude;
  }

  return magnitudeSum > 0 ? weightedSum / magnitudeSum : 0;
}

function calculateBandRatiosFromSpectrum(
  spectrum: Float32Array,
  settings?: GenerationSettings
): {
  bass: number;
  mid: number;
  treble: number;
} {
  const bassEnd = clampBin(
    Math.floor((SPECTRUM_SIZE - 1) * (settings?.bassEnd ?? BASS_BAND_END_RATIO))
  );
  const midEnd = clampBin(
    Math.floor((SPECTRUM_SIZE - 1) * (settings?.midEnd ?? MID_BAND_END_RATIO))
  );
  const trebleEnd = clampBin(
    Math.floor(
      (SPECTRUM_SIZE - 1) * (settings?.trebleEnd ?? TREBLE_BAND_END_RATIO)
    )
  );

  let bass = 0;
  let mid = 0;
  let treble = 0;

  for (let i = 0; i < spectrum.length; i++) {
    const energy = spectrum[i] * spectrum[i];
    if (i <= bassEnd) {
      bass += energy;
    } else if (i <= midEnd) {
      mid += energy;
    } else if (i <= trebleEnd) {
      treble += energy;
    }
  }

  const total = bass + mid + treble;
  if (total <= MIN_SPECTRUM_SUM) {
    return { bass: 0, mid: 0, treble: 0 };
  }

  return {
    bass: bass / total,
    mid: mid / total,
    treble: treble / total,
  };
}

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
  return calculateSpectralFluxFromSpectrum(
    buildSpectrum(current),
    buildSpectrum(previous)
  );
}

/**
 * Calcula o spectral centroid de um frame
 */
export function getSpectralCentroid(frame: Float32Array): number {
  return calculateSpectralCentroidFromSpectrum(buildSpectrum(frame));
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
  void sampleRate;
  return calculateBandRatiosFromSpectrum(buildSpectrum(frame), settings);
}

export function analyzeFrame(
  frame: Float32Array,
  previousSpectrum?: Float32Array,
  settings?: GenerationSettings,
  sampleRate: number = 44100
): FrameAnalysis {
  void sampleRate;
  const spectrum = buildSpectrum(frame);
  const { bass, mid, treble } = calculateBandRatiosFromSpectrum(
    spectrum,
    settings
  );

  return {
    rms: getRMS(frame),
    flux: calculateSpectralFluxFromSpectrum(spectrum, previousSpectrum),
    centroid: calculateSpectralCentroidFromSpectrum(spectrum),
    bass,
    mid,
    treble,
    spectrum,
  };
}
