import {
  Difficulty,
  GenerationSettings,
  OnsetData,
} from '../../types/game-canvas-types';

// Novos módulos
import {
  FLUX_WINDOW,
  FRAME_SIZE,
  HOP_SIZE,
  MAX_FLUX,
  MAX_STRENGTH,
  MIN_FLUX_HISTORY_LENGTH,
  MIN_TIME,
  STRENGTH_FLUX_MULTIPLIER,
} from './constants';

import { analyzeFrame } from './features';

import {
  NoteClassificationThresholds,
  decideNoteType,
} from './note-classification';

import { mergeCloseOnsets } from './onset-merger';

import { analyzeAudioStats, type AudioStats } from './statistics';
import { calculateFluxThreshold } from './thresholds';

const difficultyMultipliers: Record<Difficulty, { onsetSensitivity: number }> =
  {
    easy: { onsetSensitivity: 0.5 },
    medium: { onsetSensitivity: 1 },
    hard: { onsetSensitivity: 1.8 },
  };

// Algoritmo principal com auto-ajuste. Se precomputedStats for passado, usa análise global (evita re-análise).
export const detectOnsets = (
  audio: Float32Array,
  sr: number,
  difficulty: Difficulty = 'medium',
  settings?: GenerationSettings,
  precomputedStats?: AudioStats
): OnsetData[] => {
  if (!audio || audio.length < FRAME_SIZE || sr <= 0) return [];

  const baseSensitivity = difficultyMultipliers[difficulty].onsetSensitivity;
  const onsetSensitivity = settings?.onsetSensitivity || baseSensitivity;
  const stats = precomputedStats ?? analyzeAudioStats(audio, sr, settings);

  // Aplicar multiplicadores de dificuldade nas constantes
  // Thresholds: dividir = menor threshold = mais notas detectadas
  const FLUX_THRESHOLD_OFFSET =
    Math.max(0.01, Math.min(0.06, stats.flux.std * 0.5)) / onsetSensitivity;
  const DEFAULT_FLUX_THRESHOLD =
    Math.max(0.01, Math.min(0.08, stats.flux.median + stats.flux.std * 0.25)) /
    onsetSensitivity;
  // Intervalos: dividir = menor intervalo = mais notas permitidas
  const MIN_ONSET_INTERVAL_SEC =
    settings?.minOnsetInterval ||
    Math.max(0.08, Math.min(0.2, 0.12 + (stats.rms.std < 0.05 ? 0.05 : 0))) /
      onsetSensitivity;
  const MIN_HUMAN_ONSET_INTERVAL_SEC =
    Math.max(0.09, Math.min(0.18, 0.13 + (stats.rms.mean < 0.08 ? 0.03 : 0))) /
    onsetSensitivity;
  const MIN_STRENGTH_FILTER =
    Math.max(0.001, Math.min(0.01, stats.rms.mean * 0.1)) / onsetSensitivity;

  // Ajustar thresholds de frequência baseado na dificuldade ou settings
  const BASS_THRESHOLD =
    settings?.bassThreshold ||
    Math.max(0.18, Math.min(0.6, stats.bass.mean * 0.9)) / onsetSensitivity;
  const MID_THRESHOLD =
    settings?.midThreshold ||
    Math.max(0.18, Math.min(0.6, stats.mid.mean * 0.9)) / onsetSensitivity;
  const TREBLE_THRESHOLD =
    settings?.trebleThreshold ||
    Math.max(0.12, Math.min(0.6, stats.treble.mean * 0.9)) / onsetSensitivity;

  // Thresholds de centroid
  const CENTROID_BASS_THRESHOLD = Math.max(
    0.15,
    Math.min(0.45, stats.centroid.mean * 0.7)
  );
  const CENTROID_TREBLE_THRESHOLD = Math.max(
    0.45,
    Math.min(0.85, stats.centroid.mean * 1.1)
  );
  const CENTROID_MID_LOW_THRESHOLD = Math.max(
    0.12,
    Math.min(0.45, stats.centroid.mean * 0.6)
  );
  const CENTROID_MID_HIGH_THRESHOLD = Math.max(
    0.45,
    Math.min(0.95, stats.centroid.mean * 1.2)
  );

  const thresholds: NoteClassificationThresholds = {
    BASS_THRESHOLD,
    MID_THRESHOLD,
    TREBLE_THRESHOLD,
    CENTROID_BASS_THRESHOLD,
    CENTROID_TREBLE_THRESHOLD,
    CENTROID_MID_LOW_THRESHOLD,
    CENTROID_MID_HIGH_THRESHOLD,
    energyWeight: settings?.energyWeight,
    centroidWeight: settings?.centroidWeight,
    fluxBoost: settings?.fluxBoost,
  };

  const dynamicFluxWindow = settings?.fluxWindow || FLUX_WINDOW;

  // Janela local ~1.5s para adaptar threshold a trechos altos/baixos
  const LOCAL_WINDOW_SEC = 1.5;
  const hopSec = HOP_SIZE / sr;
  const localAlpha = Math.exp(-hopSec / LOCAL_WINDOW_SEC);
  let localFluxEMA = stats.flux.median;
  let localRmsEMA = stats.rms.median;

  const onsets: OnsetData[] = [];
  const fluxHist = new Float32Array(dynamicFluxWindow);
  const frameHist: {
    flux: number;
    time: number;
    rms: number;
    br: number;
    mr: number;
    tr: number;
    centroid: number;
  }[] = new Array(dynamicFluxWindow);
  let histLen = 0;
  let histIdx = 0;
  let previousSpectrum: Float32Array | undefined;
  let lastOnsetTime = -1;
  const noiseFloorGlobal = Math.max(0.003, stats.rms.median * 0.75);
  const prominenceFloorGlobal = Math.max(0.002, stats.flux.std * 0.2);
  const fluxMedianRef = Math.max(1e-8, stats.flux.median);
  const rmsMedianRef = Math.max(1e-8, stats.rms.median);

  for (let i = 0; i + FRAME_SIZE <= audio.length; i += HOP_SIZE) {
    const frame = audio.subarray(i, i + FRAME_SIZE);
    const peakWeightSetting = settings?.peakWeight ?? 0.25;
    const smoothFactor = settings?.smoothFactor ?? 0.15;
    const analysis = analyzeFrame(frame, previousSpectrum, settings, sr);
    const rms = analysis.rms;
    const flux = analysis.flux;

    // Apply smoothing only to the history for a more stable noise floor
    // but keep raw flux for peak detection
    const lastFlux =
      histLen > 0
        ? fluxHist[(histIdx - 1 + dynamicFluxWindow) % dynamicFluxWindow]
        : flux;
    const currentSmoothedFlux =
      lastFlux * smoothFactor + flux * (1 - smoothFactor);

    const centroid = analysis.centroid;
    const { bass: br, mid: mr, treble: tr } = analysis;
    const time = (i + (FRAME_SIZE >> 1)) / sr;
    previousSpectrum = analysis.spectrum;

    localFluxEMA =
      localAlpha * localFluxEMA + (1 - localAlpha) * currentSmoothedFlux;
    localRmsEMA = localAlpha * localRmsEMA + (1 - localAlpha) * rms;

    fluxHist[histIdx] = currentSmoothedFlux; // Store smoothed flux for threshold history
    frameHist[histIdx] = { flux, time, rms, br, mr, tr, centroid };
    histLen = Math.min(histLen + 1, dynamicFluxWindow);
    const prevIdx = (histIdx - 1 + dynamicFluxWindow) % dynamicFluxWindow;
    const prev2Idx = (histIdx - 2 + dynamicFluxWindow) % dynamicFluxWindow;

    if (histLen >= MIN_FLUX_HISTORY_LENGTH) {
      const p1 = frameHist[prevIdx];
      const p0 = frameHist[prev2Idx];

      // Peak detection on raw flux to maintain transient precision
      const isPeak = p1.flux > p0.flux && p1.flux > flux;

      if (isPeak) {
        const baseThreshold = calculateFluxThreshold(
          Array.from(fluxHist),
          histLen,
          FLUX_THRESHOLD_OFFSET,
          DEFAULT_FLUX_THRESHOLD
        );

        // Threshold local: trechos mais altos exigem pico maior; trechos mais baixos aceitam mais
        const localThresholdScale = Math.max(
          0.6,
          Math.min(1.5, localFluxEMA / fluxMedianRef)
        );
        const thresholdMultiplier = 1.0 + (peakWeightSetting - 0.25) * 0.8;
        const threshold =
          baseThreshold *
          Math.max(0.1, thresholdMultiplier) *
          localThresholdScale;

        const peakProminence = p1.flux - Math.max(p0.flux, flux);
        const prominenceFloor = Math.max(
          prominenceFloorGlobal * 0.5,
          prominenceFloorGlobal * (localRmsEMA / rmsMedianRef)
        );
        const noiseFloor = Math.max(
          noiseFloorGlobal * 0.4,
          Math.min(
            noiseFloorGlobal * 1.5,
            noiseFloorGlobal * (localRmsEMA / rmsMedianRef)
          )
        );

        // Riffs pesados: baixo muito dominante → aceitar com threshold mais relaxado
        const isBassHeavy = p1.br > 0.45;
        const effectiveThreshold = isBassHeavy ? threshold * 0.72 : threshold;

        if (
          p1.flux > effectiveThreshold &&
          peakProminence > prominenceFloor &&
          p1.rms > noiseFloor &&
          p1.time - lastOnsetTime > Math.min(1.0, MIN_ONSET_INTERVAL_SEC)
        ) {
          const type = decideNoteType(
            p1.br,
            p1.mr,
            p1.tr,
            p1.centroid,
            p1.flux,
            thresholds
          );

          // Filtering based on interactive band thresholds
          let shouldKeep = true;
          if (type === 'bass' && p1.br < BASS_THRESHOLD) shouldKeep = false;
          if (type === 'mid' && p1.mr < MID_THRESHOLD) shouldKeep = false;
          if (type === 'treble' && p1.tr < TREBLE_THRESHOLD) shouldKeep = false;

          // Suprimir onsets que parecem voz: mid dominante com pouco grave/agudo (sílabas, contagem)
          const vocalLike = type === 'mid' && p1.br < 0.22 && p1.tr < 0.28;
          if (vocalLike && peakProminence < prominenceFloor * 1.55)
            shouldKeep = false;

          if (shouldKeep) {
            const strength = Math.min(
              MAX_STRENGTH,
              p1.rms * (1 + p1.flux * STRENGTH_FLUX_MULTIPLIER)
            );
            onsets.push({
              time: p1.time,
              frequency: {
                bass: p1.br,
                mid: p1.mr,
                treble: p1.tr,
                energy: Math.min(MAX_STRENGTH, p1.rms),
              },
              strength,
              type,
              flux: Math.min(MAX_FLUX, p1.flux),
            });
            lastOnsetTime = p1.time;
          }
        }
      }
    }
    histIdx = (histIdx + 1) % dynamicFluxWindow;
  }

  const duration = audio.length / sr;
  if (duration <= 0) return onsets;

  if (onsets.length > 1) onsets.sort((a, b) => a.time - b.time);

  const mergedOnsets = mergeCloseOnsets(onsets, MIN_HUMAN_ONSET_INTERVAL_SEC);

  if (mergedOnsets.length > 0) {
    for (const element of mergedOnsets) {
      element.strength += element.flux || 0;
      element.flux = Math.min(MAX_FLUX, element.flux || 0);
    }
  }

  const finalOnsets: OnsetData[] = [];
  for (let i = 0, l = mergedOnsets.length; i < l; ++i) {
    const o = mergedOnsets[i];
    if (
      o.time >= MIN_TIME &&
      o.time <= duration &&
      o.strength > MIN_STRENGTH_FILTER
    ) {
      finalOnsets.push(o);
    }
  }
  return finalOnsets;
};
