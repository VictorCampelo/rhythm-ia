import { GenerationSettings } from '../../types/game-canvas-types';
import {
  CENTROID_NORMALIZATION_FACTOR,
  FRAME_SIZE,
  HOP_SIZE,
} from './constants';
import {
  getBandRatios,
  getRMS,
  getSpectralCentroid,
  getSpectralFlux,
} from './features';

/**
 * Estatísticas calculadas da análise do áudio
 */
export interface AudioStats {
  flux: {
    min: number;
    max: number;
    mean: number;
    median: number;
    std: number;
  };
  rms: {
    min: number;
    max: number;
    mean: number;
    median: number;
    std: number;
  };
  centroid: {
    min: number;
    max: number;
    mean: number;
    median: number;
    std: number;
  };
  bass: {
    min: number;
    max: number;
    mean: number;
    median: number;
  };
  mid: {
    min: number;
    max: number;
    mean: number;
    median: number;
  };
  treble: {
    min: number;
    max: number;
    mean: number;
    median: number;
  };
  frameCount: number;
}

/**
 * Analisa o áudio para extrair estatísticas relevantes para auto-ajuste dos parâmetros
 */
export function analyzeAudioStats(
  audio: Float32Array,
  sr: number,
  settings?: GenerationSettings
): AudioStats {
  const step = Math.max(1, Math.floor(audio.length / (sr * 10)));
  const fluxes: number[] = [];
  const rmsVals: number[] = [];
  const centroids: number[] = [];
  const bassVals: number[] = [];
  const midVals: number[] = [];
  const trebleVals: number[] = [];

  const prevFrame = new Float32Array(FRAME_SIZE);

  for (let i = 0; i + FRAME_SIZE <= audio.length; i += HOP_SIZE * step) {
    const frame = audio.subarray(i, i + FRAME_SIZE);
    const rms = getRMS(frame);
    const flux = getSpectralFlux(frame, prevFrame);
    const centroid = getSpectralCentroid(frame);
    const {
      bass: br,
      mid: mr,
      treble: tr,
    } = getBandRatios(frame, settings, sr);

    rmsVals.push(rms);
    fluxes.push(flux);
    centroids.push(centroid / (FRAME_SIZE * CENTROID_NORMALIZATION_FACTOR));
    bassVals.push(br);
    midVals.push(mr);
    trebleVals.push(tr);

    prevFrame.set(frame);
  }

  function median(arr: number[]) {
    const sorted = arr.slice().sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0
      ? (sorted[mid - 1] + sorted[mid]) / 2
      : sorted[mid];
  }

  function mean(arr: number[]) {
    return arr.reduce((a, b) => a + b, 0) / arr.length;
  }

  return {
    flux: {
      min: Math.min(...fluxes),
      max: Math.max(...fluxes),
      mean: mean(fluxes),
      median: median(fluxes),
      std: Math.sqrt(mean(fluxes.map(f => (f - mean(fluxes)) ** 2))),
    },
    rms: {
      min: Math.min(...rmsVals),
      max: Math.max(...rmsVals),
      mean: mean(rmsVals),
      median: median(rmsVals),
      std: Math.sqrt(mean(rmsVals.map(f => (f - mean(rmsVals)) ** 2))),
    },
    centroid: {
      min: Math.min(...centroids),
      max: Math.max(...centroids),
      mean: mean(centroids),
      median: median(centroids),
      std: Math.sqrt(mean(centroids.map(f => (f - mean(centroids)) ** 2))),
    },
    bass: {
      min: Math.min(...bassVals),
      max: Math.max(...bassVals),
      mean: mean(bassVals),
      median: median(bassVals),
    },
    mid: {
      min: Math.min(...midVals),
      max: Math.max(...midVals),
      mean: mean(midVals),
      median: median(midVals),
    },
    treble: {
      min: Math.min(...trebleVals),
      max: Math.max(...trebleVals),
      mean: mean(trebleVals),
      median: median(trebleVals),
    },
    frameCount: fluxes.length,
  };
}
