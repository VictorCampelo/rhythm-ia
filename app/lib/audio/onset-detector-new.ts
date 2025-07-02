import FFT from "fft.js";
import { OnsetData, NoteType } from "../shared/types";
import { calculateBandEnergy } from "./band-energy";

/**
 * Onset Detector (auto-ajuste)
 *
 * Antes de detectar onsets, analisa a música para extrair estatísticas
 * e auto-ajustar os principais parâmetros de detecção de acordo com o perfil do áudio.
 */

// Parâmetros base (podem ser ajustados dinamicamente)
const FRAME_SIZE = 512;
const HOP_SIZE = 128;
const FLUX_WINDOW = 5;
const MIN_FLUX_HISTORY_LENGTH = 2;

// Adjusted band ratios based on common frequency ranges for a 44.1kHz sample rate
const BASS_MAX_FREQ = 250;
const MID_MAX_FREQ = 4000;
const TREBLE_MAX_FREQ = 10000;

const CENTROID_NORMALIZATION_FACTOR = FRAME_SIZE / 2.5;
const MAX_FLUX_FACTOR = 1.6;
const FLUX_FACTOR_MULTIPLIER = 0.4;
const MAX_STRENGTH = 1;
const STRENGTH_FLUX_MULTIPLIER = 0.5;
const MAX_FLUX = 1;

const BASE_DENSITY = 1.5;
const FLUX_DENSITY_MULTIPLIER = 0.9;
const MIN_TIME = 0;

const ENERGY_THRESHOLD_MULTIPLIER = 0.4;
const PHASE_DEVIATION_THRESHOLD = 0.25;
const COMPLEX_DOMAIN_THRESHOLD = 0.3;
const TEMPORAL_ENERGY_FACTOR = 0.6;

const hanningWindow = new Float32Array(FRAME_SIZE);
for (let i = 0; i < FRAME_SIZE; i++) {
  hanningWindow[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (FRAME_SIZE - 1)));
}

function applyWindow(frame: Float32Array): Float32Array {
  const windowedFrame = new Float32Array(FRAME_SIZE);
  for (let i = 0; i < FRAME_SIZE; i++) {
    windowedFrame[i] = frame[i] * hanningWindow[i];
  }
  return windowedFrame;
}

function getMagnitudeSpectrum(fft: any, frame: Float32Array): Float32Array {
  const complexSpectrum = fft.createComplexArray();
  fft.realTransform(complexSpectrum, frame);
  const magnitudeSpectrum = new Float32Array(FRAME_SIZE / 2);
  for (let i = 0; i < FRAME_SIZE / 2; i++) {
    magnitudeSpectrum[i] = Math.hypot(
      complexSpectrum[2 * i],
      complexSpectrum[2 * i + 1]
    );
  }
  return magnitudeSpectrum;
}

function getComplexSpectrum(fft: any, frame: Float32Array): Float32Array {
  const complexSpectrum = fft.createComplexArray();
  fft.realTransform(complexSpectrum, frame);
  return complexSpectrum;
}

function getSpectralFlux(current: Float32Array, previous: Float32Array): number {
  let flux = 0;
  const len = Math.min(current.length, previous.length);
  for (let i = 0; i < len; i++) {
    const diff = current[i] - previous[i];
    if (diff > 0) flux += diff;
  }
  return flux / len;
}

function getEnergyFlux(current: Float32Array, previous: Float32Array): number {
  let energyFlux = 0;
  const len = Math.min(current.length, previous.length);
  for (let i = 0; i < len; i++) {
    const currentEnergy = current[i] * current[i];
    const previousEnergy = previous[i] * previous[i];
    const energyDiff = currentEnergy - previousEnergy;
    if (energyDiff > 0) energyFlux += energyDiff;
  }
  return Math.sqrt(energyFlux / len);
}

function getPhaseDeviation(currentComplex: Float32Array, previousComplex: Float32Array): number {
  let deviation = 0;
  const len = Math.min(currentComplex.length, previousComplex.length) / 2;
  for (let i = 0; i < len; i++) {
    const currentPhase = Math.atan2(currentComplex[2 * i + 1], currentComplex[2 * i]);
    const previousPhase = Math.atan2(previousComplex[2 * i + 1], previousComplex[2 * i]);
    let phaseDiff = currentPhase - previousPhase;
    if (phaseDiff > Math.PI) phaseDiff -= 2 * Math.PI;
    if (phaseDiff < -Math.PI) phaseDiff += 2 * Math.PI;
    deviation += Math.abs(phaseDiff);
  }
  return deviation / len;
}

function getComplexDomainFlux(currentComplex: Float32Array, previousComplex: Float32Array): number {
  let flux = 0;
  const len = Math.min(currentComplex.length, previousComplex.length) / 2;
  for (let i = 0; i < len; i++) {
    const currentReal = currentComplex[2 * i];
    const currentImag = currentComplex[2 * i + 1];
    const previousReal = previousComplex[2 * i];
    const previousImag = previousComplex[2 * i + 1];
    const diffReal = currentReal - previousReal;
    const diffImag = currentImag - previousImag;
    const complexDiff = Math.hypot(diffReal, diffImag);
    flux += complexDiff;
  }
  return flux / len;
}

function getSpectralCentroid(spectrum: Float32Array): number {
  let weightedSum = 0, magnitudeSum = 0;
  const len = spectrum.length;
  for (let i = 1; i < len; i++) {
    const mag = spectrum[i];
    weightedSum += i * mag;
    magnitudeSum += mag;
  }
  return magnitudeSum > 0 ? weightedSum / magnitudeSum : 0;
}

function getHighFrequencyContent(spectrum: Float32Array): number {
  let hfc = 0;
  const len = spectrum.length;
  for (let i = 1; i < len; i++) {
    hfc += i * spectrum[i];
  }
  return hfc;
}

function getTemporalEnergy(frame: Float32Array): number {
  let energy = 0;
  for (let i = 0; i < frame.length; i++) {
    energy += frame[i] * frame[i];
  }
  return Math.sqrt(energy / frame.length);
}

function getBandRatios(spectrum: Float32Array, sr: number): { bass: number; mid: number; treble: number } {
  const freqPerBin = sr / FRAME_SIZE;
  const bassEndBin = Math.floor(BASS_MAX_FREQ / freqPerBin);
  const midEndBin = Math.floor(MID_MAX_FREQ / freqPerBin);
  const trebleEndBin = Math.floor(TREBLE_MAX_FREQ / freqPerBin);

  const bass = calculateBandEnergy(spectrum, 0, bassEndBin);
  const mid = calculateBandEnergy(spectrum, bassEndBin, midEndBin);
  const treble = calculateBandEnergy(spectrum, midEndBin, trebleEndBin);

  const total = bass + mid + treble;
  if (total === 0) return { bass: 0, mid: 0, treble: 0 };
  return { bass: bass / total, mid: mid / total, treble: treble / total };
}

function detectKickDrum(spectrum: Float32Array, sr: number): number {
  const freqPerBin = sr / FRAME_SIZE;
  const kickBandStart = Math.floor(40 / freqPerBin);
  const kickBandEnd = Math.floor(80 / freqPerBin);
  const kickEnergy = calculateBandEnergy(spectrum, kickBandStart, Math.min(kickBandEnd, spectrum.length));

  let totalEnergy = 0;
  for (let i = 0; i < spectrum.length; i++) {
    totalEnergy += spectrum[i];
  }

  return totalEnergy > 0 ? kickEnergy / totalEnergy : 0;
}

function detectSnareDrum(spectrum: Float32Array, sr: number): number {
  const freqPerBin = sr / FRAME_SIZE;
  const snareBandStart = Math.floor(150 / freqPerBin);
  const snareBandEnd = Math.floor(300 / freqPerBin);
  const snareEnergy = calculateBandEnergy(spectrum, snareBandStart, Math.min(snareBandEnd, spectrum.length));

  let totalEnergy = 0;
  for (let i = 0; i < spectrum.length; i++) {
    totalEnergy += spectrum[i];
  }

  return totalEnergy > 0 ? snareEnergy / totalEnergy : 0;
}

function detectPercussion(spectrum: Float32Array, frame: Float32Array, sr: number): number {
  const kickRatio = detectKickDrum(spectrum, sr);
  const snareRatio = detectSnareDrum(spectrum, sr);

  let percussionScore = 0;

  if (kickRatio > 0.08) percussionScore += kickRatio * 2;
  if (snareRatio > 0.06) percussionScore += snareRatio * 1.5;

  const temporalEnergy = getTemporalEnergy(frame);
  if (temporalEnergy > 0.02) percussionScore += temporalEnergy * 0.5;

  return Math.min(1, percussionScore);
}

function calculateFluxThreshold(fluxHist: number[], len: number, FLUX_THRESHOLD_OFFSET: number, DEFAULT_FLUX_THRESHOLD: number): number {
  if (len < MIN_FLUX_HISTORY_LENGTH) return DEFAULT_FLUX_THRESHOLD;
  const sorted = fluxHist.slice(0, len).sort((a, b) => a - b);
  const median = sorted[Math.floor(len / 2)];
  return median + FLUX_THRESHOLD_OFFSET;
}

function isMultiModalOnset(
  flux: number,
  energyFlux: number,
  phaseDeviation: number,
  complexFlux: number,
  temporalEnergy: number,
  thresholds: {
    fluxThreshold: number;
    energyThreshold: number;
    phaseThreshold: number;
    complexThreshold: number;
    temporalThreshold: number;
  }
): boolean {
  let detectionCount = 0;
  let detectionScore = 0;

  if (flux > thresholds.fluxThreshold) {
    detectionCount++;
    detectionScore += flux / thresholds.fluxThreshold;
  }
  if (energyFlux > thresholds.energyThreshold) {
    detectionCount++;
    detectionScore += energyFlux / thresholds.energyThreshold;
  }
  if (phaseDeviation > thresholds.phaseThreshold) {
    detectionCount++;
    detectionScore += phaseDeviation / thresholds.phaseThreshold;
  }
  if (complexFlux > thresholds.complexThreshold) {
    detectionCount++;
    detectionScore += complexFlux / thresholds.complexThreshold;
  }
  if (temporalEnergy > thresholds.temporalThreshold) {
    detectionCount++;
    detectionScore += temporalEnergy / thresholds.temporalThreshold;
  }

  return detectionCount >= 1 || detectionScore >= 1.5;
}

function decideNoteType(
  br: number,
  mr: number,
  tr: number,
  centroid: number,
  flux: number,
  hfc: number,
  thresholds: any,
  kickRatio?: number,
  snareRatio?: number
): NoteType {
  const {
    BASS_THRESHOLD,
    MID_THRESHOLD,
    TREBLE_THRESHOLD,
    CENTROID_BASS_THRESHOLD,
    CENTROID_TREBLE_THRESHOLD,
    HFC_TREBLE_THRESHOLD,
  } = thresholds;

  const fluxFactor = Math.min(MAX_FLUX_FACTOR, 1 + flux * FLUX_FACTOR_MULTIPLIER);
  const centroidNorm = Math.min(1, centroid / CENTROID_NORMALIZATION_FACTOR);

  if (kickRatio && kickRatio > 0.15) return "bass";
  if (snareRatio && snareRatio > 0.12) return "mid";

  if (tr > TREBLE_THRESHOLD * fluxFactor && hfc > HFC_TREBLE_THRESHOLD) return "treble";
  if (br > BASS_THRESHOLD * fluxFactor && centroidNorm < CENTROID_BASS_THRESHOLD) return "bass";
  if (tr > TREBLE_THRESHOLD * fluxFactor && centroidNorm > CENTROID_TREBLE_THRESHOLD) return "treble";

  if (br > mr && br > tr) return "bass";
  if (tr > mr && tr > br) return "treble";
  if (mr > br && mr > tr) return "mid";
  return "full";
}

// Merge otimizado: menos objetos temporários, sem reduce
function mergeCloseOnsets(onsets: OnsetData[], minInterval: number): OnsetData[] {
  if (onsets.length === 0) return [];
  const merged: OnsetData[] = [];
  let groupStart = 0, n = onsets.length;

  function getDominantType(types: NoteType[]): NoteType {
    if (types.includes("full")) return "full";
    if (types.includes("bass")) return "bass";
    if (types.includes("mid")) return "mid";
    if (types.includes("treble")) return "treble";
    return types[0];
  }

  while (groupStart < n) {
    let groupEnd = groupStart + 1;
    while (groupEnd < n && onsets[groupEnd].time - onsets[groupEnd - 1].time < minInterval) {
      groupEnd++;
    }
    if (groupEnd - groupStart === 1) {
      merged.push(onsets[groupStart]);
    } else {
      let sumTime = 0, maxStrength = 0, sumFlux = 0;
      const types: NoteType[] = [];
      for (let i = groupStart; i < groupEnd; ++i) {
        const o = onsets[i];
        sumTime += o.time;
        maxStrength = Math.max(maxStrength, o.strength);
        sumFlux += o.flux || 0;
        types.push(o.type);
      }
      const len = groupEnd - groupStart;
      merged.push({
        ...onsets[groupStart],
        time: sumTime / len,
        strength: maxStrength,
        type: getDominantType(types),
        flux: sumFlux / len,
      });
    }
    groupStart = groupEnd;
  }
  return merged;
}

function analyzeAudioStats(audio: Float32Array, sr: number) {
  const sampleStep = 3;
  const maxSamples = 1200;
  const fft = new (FFT as any)(FRAME_SIZE);
  const prevSpectrum = new Float32Array(FRAME_SIZE / 2);
  const prevComplex = new Float32Array(FRAME_SIZE);
  const prevFrame = new Float32Array(FRAME_SIZE);

  const fluxes: number[] = [];
  const energyFluxes: number[] = [];
  const phaseDeviations: number[] = [];
  const complexFluxes: number[] = [];
  const temporalEnergies: number[] = [];
  const centroids: number[] = [];
  const hfcs: number[] = [];
  const bassVals: number[] = [];
  const midVals: number[] = [];
  const trebleVals: number[] = [];

  const totalFrames = Math.floor((audio.length - FRAME_SIZE) / HOP_SIZE) + 1;
  const framesToProcess = Math.min(totalFrames, Math.ceil(maxSamples * sampleStep));

  for (let i = 0, frameCount = 0; i + FRAME_SIZE <= audio.length && frameCount < framesToProcess; i += HOP_SIZE * sampleStep, frameCount += sampleStep) {
    const frame = audio.subarray(i, i + FRAME_SIZE);
    const windowedFrame = applyWindow(frame);
    const spectrum = getMagnitudeSpectrum(fft, windowedFrame);
    const complexSpectrum = getComplexSpectrum(fft, windowedFrame);

    const flux = getSpectralFlux(spectrum, prevSpectrum);
    const energyFlux = getEnergyFlux(frame, prevFrame);
    const phaseDeviation = getPhaseDeviation(complexSpectrum, prevComplex);
    const complexFlux = getComplexDomainFlux(complexSpectrum, prevComplex);
    const temporalEnergy = getTemporalEnergy(frame);
    const centroid = getSpectralCentroid(spectrum);
    const hfc = getHighFrequencyContent(spectrum);
    const { bass: br, mid: mr, treble: tr } = getBandRatios(spectrum, sr);

    fluxes.push(flux);
    energyFluxes.push(energyFlux);
    phaseDeviations.push(phaseDeviation);
    complexFluxes.push(complexFlux);
    temporalEnergies.push(temporalEnergy);
    centroids.push(centroid / CENTROID_NORMALIZATION_FACTOR);
    hfcs.push(hfc);
    bassVals.push(br);
    midVals.push(mr);
    trebleVals.push(tr);

    prevSpectrum.set(spectrum);
    prevComplex.set(complexSpectrum);
    prevFrame.set(frame);
  }

  const calcStats = (arr: number[]) => {
    if (arr.length === 0) return { mean: 0, median: 0, std: 0 };
    const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
    const sorted = [...arr].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    const std = Math.sqrt(arr.map((x) => Math.pow(x - mean, 2)).reduce((a, b) => a + b, 0) / arr.length);
    return { mean, median, std };
  };

  const stats = {
    flux: calcStats(fluxes),
    energyFlux: calcStats(energyFluxes),
    phaseDeviation: calcStats(phaseDeviations),
    complexFlux: calcStats(complexFluxes),
    temporalEnergy: calcStats(temporalEnergies),
    centroid: calcStats(centroids),
    hfc: calcStats(hfcs),
    bass: calcStats(bassVals),
    mid: calcStats(midVals),
    treble: calcStats(trebleVals),
  };

  console.log("[OnsetDetector] Enhanced audio stats:", stats);
  return stats;
}

export const detectOnsets = (audio: Float32Array, sr: number): OnsetData[] => {
  if (!audio || audio.length < FRAME_SIZE || sr <= 0) {
    console.warn("[OnsetDetector] Invalid audio or sample rate.");
    return [];
  }

  const stats = analyzeAudioStats(audio, sr);

  const FLUX_THRESHOLD_OFFSET = Math.max(0.003, stats.flux.std * 0.25);
  const DEFAULT_FLUX_THRESHOLD = Math.max(0.005, stats.flux.median * 0.5);
  const MIN_ONSET_INTERVAL_SEC = 0.02;
  const MIN_HUMAN_ONSET_INTERVAL_SEC = 0.05;
  const MIN_STRENGTH_FILTER = 0.002;

  const BASS_THRESHOLD = Math.max(0.08, stats.bass.mean * 0.5);
  const MID_THRESHOLD = Math.max(0.08, stats.mid.mean * 0.5);
  const TREBLE_THRESHOLD = Math.max(0.05, stats.treble.mean * 0.4);
  const CENTROID_BASS_THRESHOLD = Math.max(0.05, stats.centroid.mean * 0.5);
  const CENTROID_TREBLE_THRESHOLD = Math.max(0.3, stats.centroid.mean * 0.8);
  const HFC_TREBLE_THRESHOLD = stats.hfc.mean * 0.6;

  const ENERGY_THRESHOLD = Math.max(0.01, stats.energyFlux.median * ENERGY_THRESHOLD_MULTIPLIER);
  const PHASE_THRESHOLD = Math.max(0.1, stats.phaseDeviation.mean * PHASE_DEVIATION_THRESHOLD);
  const COMPLEX_THRESHOLD = Math.max(0.02, stats.complexFlux.median * COMPLEX_DOMAIN_THRESHOLD);
  const TEMPORAL_THRESHOLD = Math.max(0.02, stats.temporalEnergy.mean * TEMPORAL_ENERGY_FACTOR);

  const dynamicParams = {
    FLUX_THRESHOLD_OFFSET,
    DEFAULT_FLUX_THRESHOLD,
    MIN_ONSET_INTERVAL_SEC,
    BASS_THRESHOLD,
    MID_THRESHOLD,
    TREBLE_THRESHOLD,
    CENTROID_BASS_THRESHOLD,
    CENTROID_TREBLE_THRESHOLD,
    HFC_TREBLE_THRESHOLD,
  };

  console.log("[OnsetDetector] Enhanced dynamic parameters:", dynamicParams);

  const onsets: OnsetData[] = [];
  const fft = new (FFT as any)(FRAME_SIZE);
  const fluxHist = new Float32Array(FLUX_WINDOW);
  const energyHist = new Float32Array(FLUX_WINDOW);
  const frameHist: {
    flux: number;
    energyFlux: number;
    phaseDeviation: number;
    complexFlux: number;
    temporalEnergy: number;
    time: number;
    br: number;
    mr: number;
    tr: number;
    centroid: number;
    hfc: number;
    strength: number;
    kickRatio: number;
    snareRatio: number;
  }[] = new Array(FLUX_WINDOW);

  let histLen = 0, histIdx = 0;
  const prevSpectrum = new Float32Array(FRAME_SIZE / 2);
  const prevComplex = new Float32Array(FRAME_SIZE);
  const prevFrame = new Float32Array(FRAME_SIZE);
  let lastOnsetTime = -1;

  for (let i = 0; i + FRAME_SIZE <= audio.length; i += HOP_SIZE) {
    const frame = audio.subarray(i, i + FRAME_SIZE);
    const windowedFrame = applyWindow(frame);
    const spectrum = getMagnitudeSpectrum(fft, windowedFrame);
    const complexSpectrum = getComplexSpectrum(fft, windowedFrame);

    const flux = getSpectralFlux(spectrum, prevSpectrum);
    const energyFlux = getEnergyFlux(frame, prevFrame);
    const phaseDeviation = getPhaseDeviation(complexSpectrum, prevComplex);
    const complexFlux = getComplexDomainFlux(complexSpectrum, prevComplex);
    const temporalEnergy = getTemporalEnergy(frame);
    const centroid = getSpectralCentroid(spectrum);
    const hfc = getHighFrequencyContent(spectrum);
    const { bass: br, mid: mr, treble: tr } = getBandRatios(spectrum, sr);
    const kickRatio = detectKickDrum(spectrum, sr);
    const snareRatio = detectSnareDrum(spectrum, sr);
    const time = (i + HOP_SIZE) / sr;

    let strengthSum = 0;
    for (let j = 0; j < frame.length; j++) {
      strengthSum += frame[j] * frame[j];
    }
    const strength = Math.sqrt(strengthSum / frame.length);

    fluxHist[histIdx] = flux;
    energyHist[histIdx] = energyFlux;
    frameHist[histIdx] = {
      flux,
      energyFlux,
      phaseDeviation,
      complexFlux,
      temporalEnergy,
      time,
      br,
      mr,
      tr,
      centroid,
      hfc,
      strength,
      kickRatio,
      snareRatio
    };

    histLen = Math.min(histLen + 1, FLUX_WINDOW);
    const prevIdx = (histIdx - 1 + FLUX_WINDOW) % FLUX_WINDOW;
    const prev2Idx = (histIdx - 2 + FLUX_WINDOW) % FLUX_WINDOW;

    if (histLen >= MIN_FLUX_HISTORY_LENGTH) {
      const p1 = frameHist[prevIdx];
      const p0 = frameHist[prev2Idx];
      const current = frameHist[histIdx];

      const isFluxPeak = p1.flux > p0.flux && p1.flux > current.flux;
      const isEnergyPeak = p1.energyFlux > p0.energyFlux && p1.energyFlux > current.energyFlux;

      if (isFluxPeak || isEnergyPeak) {
        const fluxInWindow = Array.from(fluxHist.slice(0, histLen));
        const energyInWindow = Array.from(energyHist.slice(0, histLen));

        const fluxThreshold = calculateFluxThreshold(fluxInWindow, histLen, FLUX_THRESHOLD_OFFSET, DEFAULT_FLUX_THRESHOLD);
        const energyThreshold = calculateFluxThreshold(energyInWindow, histLen, FLUX_THRESHOLD_OFFSET * 0.5, ENERGY_THRESHOLD);

        const multiModalThresholds = {
          fluxThreshold,
          energyThreshold,
          phaseThreshold: PHASE_THRESHOLD,
          complexThreshold: COMPLEX_THRESHOLD,
          temporalThreshold: TEMPORAL_THRESHOLD,
        };

        const percussionBoost = detectPercussion(prevSpectrum, prevFrame, sr);

        const isOnset = isMultiModalOnset(
          p1.flux,
          p1.energyFlux,
          p1.phaseDeviation,
          p1.complexFlux,
          p1.temporalEnergy,
          multiModalThresholds
        ) || percussionBoost > 0.3;

        if (isOnset && p1.time - lastOnsetTime > MIN_ONSET_INTERVAL_SEC) {
          const type = decideNoteType(p1.br, p1.mr, p1.tr, p1.centroid, p1.flux, p1.hfc, dynamicParams, p1.kickRatio, p1.snareRatio);
          const onsetStrength = Math.min(MAX_STRENGTH, p1.strength * (1 + (p1.flux + p1.energyFlux) * STRENGTH_FLUX_MULTIPLIER));

          const onsetObj: OnsetData = {
            time: p1.time,
            frequency: { bass: p1.br, mid: p1.mr, treble: p1.tr, energy: p1.strength },
            strength: onsetStrength,
            type,
            flux: Math.min(MAX_FLUX, p1.flux + p1.energyFlux * 0.5),
          };
          onsets.push(onsetObj);
          lastOnsetTime = p1.time;
        }
      }
    }

    prevSpectrum.set(spectrum);
    prevComplex.set(complexSpectrum);
    prevFrame.set(frame);
    histIdx = (histIdx + 1) % FLUX_WINDOW;
  }

  const duration = audio.length / sr;
  if (duration <= 0) return onsets;

  onsets.sort((a, b) => a.time - b.time);
  console.log(`[OnsetDetector] Enhanced onsets before merge: ${onsets.length}`);

  const mergedOnsets = mergeCloseOnsets(onsets, MIN_HUMAN_ONSET_INTERVAL_SEC);
  console.log(`[OnsetDetector] Enhanced onsets after merge: ${mergedOnsets.length}`);

  const finalOnsets = mergedOnsets.filter(
    (o) => o.time >= MIN_TIME && o.time <= duration && o.strength > MIN_STRENGTH_FILTER
  );
  console.log(`[OnsetDetector] Enhanced final onsets count: ${finalOnsets.length}`);
  return finalOnsets;
};

