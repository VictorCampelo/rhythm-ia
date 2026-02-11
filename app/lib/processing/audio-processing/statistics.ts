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
  history: {
    flux: number[];
    rms: number[];
    bass: number[];
    mid: number[];
    treble: number[];
  };
}

export function analyzeAudioStats(
  audio: Float32Array,
  sr: number,
  settings?: GenerationSettings
): AudioStats {
  const stepSize = Math.max(HOP_SIZE, Math.floor(audio.length / 1000));
  const fluxes: number[] = [];
  const rmsVals: number[] = [];
  const centroids: number[] = [];
  const bassVals: number[] = [];
  const midVals: number[] = [];
  const trebleVals: number[] = [];

  const prevFrame = new Float32Array(FRAME_SIZE);

  for (let i = 0; i + FRAME_SIZE <= audio.length; i += stepSize) {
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
    if (arr.length === 0) return 0;
    const sorted = [...arr].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0
      ? (sorted[mid - 1] + sorted[mid]) / 2
      : sorted[mid];
  }

  function mean(arr: number[]) {
    if (arr.length === 0) return 0;
    return arr.reduce((a, b) => a + b, 0) / arr.length;
  }

  const mFlux = mean(fluxes);

  return {
    flux: {
      min: Math.min(...fluxes, 0),
      max: Math.max(...fluxes, 0),
      mean: mFlux,
      median: median(fluxes),
      std: Math.sqrt(mean(fluxes.map(f => (f - mFlux) ** 2))),
    },
    rms: {
      min: Math.min(...rmsVals, 0),
      max: Math.max(...rmsVals, 0),
      mean: mean(rmsVals),
      median: median(rmsVals),
      std: Math.sqrt(mean(rmsVals.map(f => (f - mean(rmsVals)) ** 2))),
    },
    centroid: {
      min: Math.min(...centroids, 0),
      max: Math.max(...centroids, 0),
      mean: mean(centroids),
      median: median(centroids),
      std: Math.sqrt(mean(centroids.map(c => (c - mean(centroids)) ** 2))),
    },
    bass: {
      min: Math.min(...bassVals, 0),
      max: Math.max(...bassVals, 0),
      mean: mean(bassVals),
      median: median(bassVals),
    },
    mid: {
      min: Math.min(...midVals, 0),
      max: Math.max(...midVals, 0),
      mean: mean(midVals),
      median: median(midVals),
    },
    treble: {
      min: Math.min(...trebleVals, 0),
      max: Math.max(...trebleVals, 0),
      mean: mean(trebleVals),
      median: median(trebleVals),
    },
    frameCount: fluxes.length,
    history: {
      flux: fluxes,
      rms: rmsVals,
      bass: bassVals,
      mid: midVals,
      treble: trebleVals,
    },
  };
}
