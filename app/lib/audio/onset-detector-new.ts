import { OnsetData, NoteType } from "../shared/types";
import { calculateBandEnergy } from "./band-energy";

/**
 * Onset Detector (auto-ajuste)
 *
 * Antes de detectar onsets, analisa a música para extrair estatísticas
 * e auto-ajustar os principais parâmetros de detecção de acordo com o perfil do áudio.
 */

// Parâmetros base (podem ser ajustados dinamicamente)
const FRAME_SIZE = 1024;
const HOP_SIZE = 512; // Aumentado para reduzir o número de frames processados
const FLUX_WINDOW = 5; // Reduzido para menos cálculos
const MIN_FLUX_HISTORY_LENGTH = 3;

const BASS_BAND_END_RATIO = 0.15;
const MID_BAND_END_RATIO = 0.5;
const TREBLE_BAND_END_RATIO = 0.8;

const CENTROID_NORMALIZATION_FACTOR = 0.5;
const MAX_FLUX_FACTOR = 1.18;
const FLUX_FACTOR_MULTIPLIER = 0.18;
const MAX_STRENGTH = 1;
const STRENGTH_FLUX_MULTIPLIER = 0.22;
const MAX_FLUX = 1;

const BASE_DENSITY = 1.15;
const FLUX_DENSITY_MULTIPLIER = 0.7;
const MIN_TIME = 0;

// Função otimizada para cálculo RMS
function getRMS(frame: Float32Array): number {
  let sum = 0;
  const len = frame.length;
  for (let i = 0; i < len; i += 2) { // Processando a cada 2 amostras para otimização
    sum += frame[i] * frame[i];
  }
  return Math.sqrt(sum * 2 / len); // Ajuste para compensar o passo 2
}

// Função otimizada para cálculo de fluxo espectral
function getSpectralFlux(current: Float32Array, previous: Float32Array): number {
  let flux = 0;
  const len = Math.min(current.length, previous.length);
  for (let i = 0; i < len; i += 2) { // Processando a cada 2 amostras
    const diff = current[i] - previous[i];
    if (diff > 0) flux += diff;
  }
  return flux * 2 / len; // Ajuste para compensar o passo 2
}

// Função otimizada para cálculo de centroide espectral
function getSpectralCentroid(frame: Float32Array): number {
  let weightedSum = 0, magnitudeSum = 0;
  const len = frame.length;
  for (let i = 2; i < len; i += 2) { // Começando de 2 e pulando a cada 2
    const mag = Math.abs(frame[i]);
    weightedSum += i * mag;
    magnitudeSum += mag;
  }
  return magnitudeSum > 0 ? weightedSum / magnitudeSum : 0;
}

function getBandRatios(frame: Float32Array): { bass: number; mid: number; treble: number } {
  const bassEnd = Math.floor(FRAME_SIZE * BASS_BAND_END_RATIO);
  const midEnd = Math.floor(FRAME_SIZE * MID_BAND_END_RATIO);
  const trebleEnd = Math.floor(FRAME_SIZE * TREBLE_BAND_END_RATIO);
  const bass = calculateBandEnergy(frame, 0, bassEnd);
  const mid = calculateBandEnergy(frame, bassEnd, midEnd);
  const treble = calculateBandEnergy(frame, midEnd, trebleEnd);
  const total = bass + mid + treble;
  if (total === 0) return { bass: 0, mid: 0, treble: 0 };
  return { bass: bass / total, mid: mid / total, treble: treble / total };
}

function calculateFluxThreshold(fluxHist: number[], len: number, FLUX_THRESHOLD_OFFSET: number, DEFAULT_FLUX_THRESHOLD: number): number {
  if (len < MIN_FLUX_HISTORY_LENGTH) return DEFAULT_FLUX_THRESHOLD;
  // Mediana rápida (histórico pequeno)
  const sorted = fluxHist.slice(0, len).sort((a, b) => a - b);
  const median = sorted[Math.floor(len / 2)];
  return median + FLUX_THRESHOLD_OFFSET;
}

function decideNoteType(
  br: number,
  mr: number,
  tr: number,
  centroid: number,
  flux: number,
  thresholds: any
): NoteType {
  const {
    BASS_THRESHOLD,
    MID_THRESHOLD,
    TREBLE_THRESHOLD,
    CENTROID_BASS_THRESHOLD,
    CENTROID_TREBLE_THRESHOLD,
    CENTROID_MID_LOW_THRESHOLD,
    CENTROID_MID_HIGH_THRESHOLD
  } = thresholds;
  const fluxFactor = Math.min(MAX_FLUX_FACTOR, 1 + flux * FLUX_FACTOR_MULTIPLIER);
  const centroidNorm = Math.min(1, centroid / (FRAME_SIZE * CENTROID_NORMALIZATION_FACTOR));
  if (br > BASS_THRESHOLD * fluxFactor && centroidNorm < CENTROID_BASS_THRESHOLD) return "bass";
  if (tr > TREBLE_THRESHOLD * fluxFactor && centroidNorm > CENTROID_TREBLE_THRESHOLD) return "treble";
  if (
    mr > MID_THRESHOLD * fluxFactor &&
    centroidNorm > CENTROID_MID_LOW_THRESHOLD &&
    centroidNorm < CENTROID_MID_HIGH_THRESHOLD
  ) return "mid";
  if (br > mr && br > tr) return "bass";
  if (tr > mr && tr > br) return "treble";
  if (mr > br && mr > tr) return "mid";
  return "full";
}

// Merge otimizado: menos objetos temporários, sem reduce
function mergeCloseOnsets(onsets: OnsetData[], minInterval: number): OnsetData[] {
  if (onsets.length === 0) return [];
  const merged: OnsetData[] = [];
  let groupStart = 0, groupEnd = 0, n = onsets.length;

  function getDominantType(types: NoteType[]): NoteType {
    if (types.includes("full")) return "full";
    if (types.includes("bass")) return "bass";
    if (types.includes("mid")) return "mid";
    if (types.includes("treble")) return "treble";
    return types[0];
  }

  while (groupStart < n) {
    groupEnd = groupStart + 1;
    while (
      groupEnd < n &&
      onsets[groupEnd].time - onsets[groupEnd - 1].time < minInterval
    ) {
      groupEnd++;
    }
    if (groupEnd - groupStart === 1) {
      merged.push(onsets[groupStart]);
    } else {
      // Média e máximo sem reduce
      let sumTime = 0, maxStrength = 0, sumFlux = 0, sumBass = 0, sumMid = 0, sumTreble = 0, sumEnergy = 0;
      const types: NoteType[] = [];
      for (let i = groupStart; i < groupEnd; ++i) {
        const o = onsets[i];
        sumTime += o.time;
        maxStrength = Math.max(maxStrength, o.strength);
        sumFlux += o.flux || 0;
        sumBass += o.frequency?.bass || 0;
        sumMid += o.frequency?.mid || 0;
        sumTreble += o.frequency?.treble || 0;
        sumEnergy += o.frequency?.energy || 0;
        types.push(o.type);
      }
      const len = groupEnd - groupStart;
      merged.push({
        time: sumTime / len,
        frequency: {
          bass: sumBass / len,
          mid: sumMid / len,
          treble: sumTreble / len,
          energy: sumEnergy / len,
        },
        strength: maxStrength,
        type: getDominantType(types),
        flux: sumFlux / len,
      });
    }
    groupStart = groupEnd;
  }
  return merged;
}

// Analisa a música para extrair estatísticas relevantes - versão otimizada
function analyzeAudioStats(audio: Float32Array, sr: number) {
  // Reduzir a quantidade de frames analisados para estatísticas
  const sampleStep = 4; // Analisar apenas 1 a cada 4 frames
  let prevFrame = new Float32Array(FRAME_SIZE);
  const maxSamples = 1000; // Limitar número máximo de amostras para estatísticas

  const fluxes: number[] = [];
  const rmsVals: number[] = [];
  const centroids: number[] = [];
  const bassVals: number[] = [];
  const midVals: number[] = [];
  const trebleVals: number[] = [];

  // Calcular quantos frames vamos processar no total
  const totalFrames = Math.floor((audio.length - FRAME_SIZE) / HOP_SIZE) + 1;
  const framesToProcess = Math.min(totalFrames, Math.ceil(maxSamples * sampleStep));

  for (let i = 0, frameCount = 0; i + FRAME_SIZE <= audio.length && frameCount < framesToProcess; i += HOP_SIZE * sampleStep, frameCount += sampleStep) {
    const frame = audio.subarray(i, i + FRAME_SIZE);
    const rms = getRMS(frame);
    const flux = getSpectralFlux(frame, prevFrame);
    const centroid = getSpectralCentroid(frame);
    const { bass: br, mid: mr, treble: tr } = getBandRatios(frame);

    rmsVals.push(rms);
    fluxes.push(flux);
    centroids.push(centroid / (FRAME_SIZE * CENTROID_NORMALIZATION_FACTOR));
    bassVals.push(br);
    midVals.push(mr);
    trebleVals.push(tr);

    prevFrame.set(frame);
  }

  function getAudioStats(arr: number[], calculateStd: true): { min: number; max: number; mean: number; median: number; std: number };
  function getAudioStats(arr: number[], calculateStd: false): { min: number; max: number; mean: number; median: number };
  function getAudioStats(arr: number[], calculateStd: boolean): { min: number; max: number; mean: number; median: number; std?: number } {
    if (arr.length === 0) {
      const baseStats = { min: 0, max: 0, mean: 0, median: 0 };
      return calculateStd ? { ...baseStats, std: 0 } : baseStats;
    }

    let min = Infinity;
    let max = -Infinity;
    let sum = 0;
    let sumOfSquares = 0;

    for (let i = 0; i < arr.length; i++) {
      const val = arr[i];
      if (val < min) min = val;
      if (val > max) max = val;
      sum += val;
      if (calculateStd) {
        sumOfSquares += val * val;
      }
    }

    const mean = sum / arr.length;

    const sorted = arr.slice().sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    const median =
      sorted.length % 2 === 0
        ? (sorted[mid - 1] + sorted[mid]) / 2
        : sorted[mid];

    if (!calculateStd) {
      return { min, max, mean, median };
    }

    const variance = sumOfSquares / arr.length - mean * mean;
    const std = Math.sqrt(Math.max(0, variance));
    return { min, max, mean, median, std };
  };

  const fluxStats = getAudioStats(fluxes, true);
  const rmsStats = getAudioStats(rmsVals, true);
  const centroidStats = getAudioStats(centroids, true);
  const bassStats = getAudioStats(bassVals, false);
  const midStats = getAudioStats(midVals, false);
  const trebleStats = getAudioStats(trebleVals, false);


  const stats = {
    flux: fluxStats,
    rms: rmsStats,
    centroid: centroidStats,
    bass: bassStats,
    mid: midStats,
    treble: trebleStats,
    frameCount: fluxes.length,
  };


  // LOG: Estatísticas extraídas do áudio
  // eslint-disable-next-line no-console
  console.log("[OnsetDetector] Audio stats:", stats);

  return stats;
}

// Algoritmo principal com auto-ajuste - versão otimizada
export const detectOnsets = (audio: Float32Array, sr: number): OnsetData[] => {
  if (!audio || audio.length < FRAME_SIZE || sr <= 0) {
    // eslint-disable-next-line no-console
    console.warn("[OnsetDetector] Invalid audio or sample rate.");
    return [];
  }

  // 1. Analisa a música para extrair estatísticas
  const stats = analyzeAudioStats(audio, sr);

  // 2. Ajusta parâmetros dinamicamente com base nas estatísticas
  // (Os ajustes abaixo são heurísticos e podem ser refinados)
  const FLUX_THRESHOLD_OFFSET =
    Math.max(0.01, Math.min(0.06, stats.flux.std * 0.5));
  const DEFAULT_FLUX_THRESHOLD =
    Math.max(0.01, Math.min(0.08, stats.flux.median + stats.flux.std * 0.25));
  const MIN_ONSET_INTERVAL_SEC =
    Math.max(0.04, Math.min(0.15, 0.08 + (stats.rms.std < 0.05 ? 0.03 : 0)));
  const MIN_HUMAN_ONSET_INTERVAL_SEC =
    Math.max(0.09, Math.min(0.18, 0.13 + (stats.rms.mean < 0.08 ? 0.03 : 0)));
  const MIN_STRENGTH_FILTER =
    Math.max(0.001, Math.min(0.01, stats.rms.mean * 0.1));
  const DEFAULT_AVG_STRENGTH = Math.max(0.1, Math.min(0.7, stats.rms.mean));
  const DEFAULT_AVG_FLUX = Math.max(0.1, Math.min(0.7, stats.flux.mean));

  // Thresholds para classificação de notas
  const BASS_THRESHOLD = Math.max(0.18, Math.min(0.6, stats.bass.mean * 0.9));
  const MID_THRESHOLD = Math.max(0.18, Math.min(0.6, stats.mid.mean * 0.9));
  const TREBLE_THRESHOLD = Math.max(0.12, Math.min(0.6, stats.treble.mean * 0.9));
  const CENTROID_BASS_THRESHOLD = Math.max(0.15, Math.min(0.45, stats.centroid.mean * 0.7));
  const CENTROID_TREBLE_THRESHOLD = Math.max(0.45, Math.min(0.85, stats.centroid.mean * 1.1));
  const CENTROID_MID_LOW_THRESHOLD = Math.max(0.12, Math.min(0.45, stats.centroid.mean * 0.6));
  const CENTROID_MID_HIGH_THRESHOLD = Math.max(0.45, Math.min(0.95, stats.centroid.mean * 1.2));

  const MIN_TARGET_DENSITY = 1.1;
  const MAX_TARGET_DENSITY = 2.5;
  const HIGH_STRENGTH_THRESHOLD = Math.max(0.4, Math.min(0.8, stats.rms.mean * 1.5));
  const LOW_STRENGTH_THRESHOLD = Math.max(0.1, Math.min(0.5, stats.rms.mean * 0.7));
  const HIGH_STRENGTH_MULTIPLIER = 1.08;
  const LOW_STRENGTH_MULTIPLIER = 0.97;

  const dynamicParams = {
    FLUX_THRESHOLD_OFFSET,
    DEFAULT_FLUX_THRESHOLD,
    MIN_ONSET_INTERVAL_SEC,
    MIN_HUMAN_ONSET_INTERVAL_SEC,
    MIN_STRENGTH_FILTER,
    BASS_THRESHOLD,
    MID_THRESHOLD,
    TREBLE_THRESHOLD,
    CENTROID_BASS_THRESHOLD,
    CENTROID_TREBLE_THRESHOLD,
    CENTROID_MID_LOW_THRESHOLD,
    CENTROID_MID_HIGH_THRESHOLD,
  };

  // LOG: Parâmetros ajustados dinamicamente
  // eslint-disable-next-line no-console
  console.log("[OnsetDetector] Dynamic parameters:", {
    FLUX_THRESHOLD_OFFSET,
    DEFAULT_FLUX_THRESHOLD,
    MIN_ONSET_INTERVAL_SEC,
    MIN_HUMAN_ONSET_INTERVAL_SEC,
    MIN_STRENGTH_FILTER,
    DEFAULT_AVG_STRENGTH,
    DEFAULT_AVG_FLUX,
    BASS_THRESHOLD,
    MID_THRESHOLD,
    TREBLE_THRESHOLD,
    CENTROID_BASS_THRESHOLD,
    CENTROID_TREBLE_THRESHOLD,
    CENTROID_MID_LOW_THRESHOLD,
    CENTROID_MID_HIGH_THRESHOLD,
    MIN_TARGET_DENSITY,
    MAX_TARGET_DENSITY,
    HIGH_STRENGTH_THRESHOLD,
    LOW_STRENGTH_THRESHOLD,
    HIGH_STRENGTH_MULTIPLIER,
    LOW_STRENGTH_MULTIPLIER
  });

  // 3. Detecta onsets usando os parâmetros ajustados
  const onsets: OnsetData[] = [];
  const fluxHist = new Float32Array(FLUX_WINDOW);
  const frameHist: {
    flux: number;
    time: number;
    rms: number;
    br: number;
    mr: number;
    tr: number;
    centroid: number;
  }[] = new Array(FLUX_WINDOW);
  let histLen = 0, histIdx = 0;
  let prevFrame = new Float32Array(FRAME_SIZE);
  let lastOnsetTime = -1;

  // Limitar o número máximo de frames processados para detecção
  const maxFramesToProcess = Math.floor((audio.length - FRAME_SIZE) / HOP_SIZE) + 1;

  for (let i = 0, frameIdx = 0; i + FRAME_SIZE <= audio.length && frameIdx < maxFramesToProcess; i += HOP_SIZE, ++frameIdx) {
    const frame = audio.subarray(i, i + FRAME_SIZE);
    const rms = getRMS(frame);
    const flux = getSpectralFlux(frame, prevFrame);
    const centroid = getSpectralCentroid(frame);
    const { bass: br, mid: mr, treble: tr } = getBandRatios(frame);
    const time = (i + (FRAME_SIZE >> 1)) / sr;
    prevFrame.set(frame);

    // LOG: Frame info (debug, only for first few frames)
    if (frameIdx < 5) {
      // eslint-disable-next-line no-console
      console.log(`[OnsetDetector] Frame ${frameIdx}:`, {
        time,
        rms,
        flux,
        centroid,
        br,
        mr,
        tr
      });
    }

    // Atualiza histórico circular
    fluxHist[histIdx] = flux;
    frameHist[histIdx] = { flux, time, rms, br, mr, tr, centroid };
    histLen = Math.min(histLen + 1, FLUX_WINDOW);
    const prevIdx = (histIdx - 1 + FLUX_WINDOW) % FLUX_WINDOW;
    const prev2Idx = (histIdx - 2 + FLUX_WINDOW) % FLUX_WINDOW;

    if (histLen >= MIN_FLUX_HISTORY_LENGTH) {
      const p1 = frameHist[prevIdx];
      const p0 = frameHist[prev2Idx];
      const isPeak =
        p1.flux > p0.flux &&
        p1.flux > flux;
      if (isPeak) {
        // Calcula threshold usando histórico (exceto os 2 últimos)
        const histForThresh: number[] = [];
        for (let k = 0, count = 0; count < histLen - 2; ++k) {
          if (k === prev2Idx || k === prevIdx) continue;
          histForThresh.push(fluxHist[k]);
          if (histForThresh.length >= histLen - 2) break;
        }
        const threshold = calculateFluxThreshold(histForThresh, histForThresh.length, FLUX_THRESHOLD_OFFSET, DEFAULT_FLUX_THRESHOLD);

        // LOG: Checando pico de fluxo espectral
        // eslint-disable-next-line no-console
        if (onsets.length < 10) {
          console.log(`[OnsetDetector] Peak candidate at ${p1.time.toFixed(3)}s: flux=${p1.flux.toFixed(4)}, threshold=${threshold.toFixed(4)}`);
        }

        if (
          p1.flux > threshold &&
          p1.time - lastOnsetTime > dynamicParams.MIN_ONSET_INTERVAL_SEC
        ) {
          const type = decideNoteType(p1.br, p1.mr, p1.tr, p1.centroid, p1.flux, dynamicParams);
          const strength = Math.min(
            MAX_STRENGTH,
            p1.rms * (1 + p1.flux * STRENGTH_FLUX_MULTIPLIER)
          );
          const onsetObj: OnsetData = {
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
          };
          onsets.push(onsetObj);

          // LOG: Onset detectado
          // eslint-disable-next-line no-console
          if (onsets.length <= 10) {
            console.log(`[OnsetDetector] Onset detected at ${p1.time.toFixed(3)}s:`, onsetObj);
          }
          lastOnsetTime = p1.time;
        }
      }
    }
    histIdx = (histIdx + 1) % FLUX_WINDOW;
  }

  const duration = audio.length / sr;
  if (duration <= 0) {
    // eslint-disable-next-line no-console
    console.warn("[OnsetDetector] Invalid audio duration.");
    return onsets;
  }

  // Ordena os onsets por tempo (garantia)
  if (onsets.length > 1) onsets.sort((a, b) => a.time - b.time);

  // LOG: Quantidade de onsets detectados antes do merge
  // eslint-disable-next-line no-console
  console.log(`[OnsetDetector] Onsets before merge: ${onsets.length}`);

  // Merge otimizado
  let mergedOnsets = mergeCloseOnsets(onsets, MIN_HUMAN_ONSET_INTERVAL_SEC);

  // LOG: Quantidade de onsets após merge
  // eslint-disable-next-line no-console
  console.log(`[OnsetDetector] Onsets after merge: ${mergedOnsets.length}`);

  // Cálculo de médias e densidade (mantido para compatibilidade)
  let avgStrength = DEFAULT_AVG_STRENGTH, avgFlux = DEFAULT_AVG_FLUX;
  if (mergedOnsets.length > 0) {
    let sumStrength = 0, sumFlux = 0;
    for (let i = 0; i < mergedOnsets.length; ++i) {
      sumStrength += mergedOnsets[i].strength;
      sumFlux += mergedOnsets[i].flux || 0;
    }
    avgStrength = sumStrength / mergedOnsets.length;
    avgFlux = sumFlux / mergedOnsets.length;
  }

  const baseDensity = BASE_DENSITY + avgFlux * FLUX_DENSITY_MULTIPLIER;
  let targetDensity = Math.max(
    MIN_TARGET_DENSITY,
    Math.min(MAX_TARGET_DENSITY, baseDensity)
  );
  if (avgStrength > HIGH_STRENGTH_THRESHOLD)
    targetDensity *= HIGH_STRENGTH_MULTIPLIER;
  else if (avgStrength < LOW_STRENGTH_THRESHOLD)
    targetDensity *= LOW_STRENGTH_MULTIPLIER;

  // LOG: Densidade alvo e médias
  // eslint-disable-next-line no-console
  console.log("[OnsetDetector] Final stats:", {
    avgStrength,
    avgFlux,
    baseDensity,
    targetDensity
  });

  // Filtro final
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

  // LOG: Quantidade final de onsets
  // eslint-disable-next-line no-console
  console.log(`[OnsetDetector] Final onsets count: ${finalOnsets.length}`);

  return finalOnsets;
};
