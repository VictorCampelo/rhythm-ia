import { OnsetData, NoteType } from "../shared/types";
import { calculateBandEnergy } from "./band-energy";
import { generateAdditionalNotes } from "./additional-notes";

const GLOBAL_MULTIPLIER = 1;

const FRAME_SIZE = 1024 * GLOBAL_MULTIPLIER;
const HOP_SIZE = 256 * GLOBAL_MULTIPLIER;
const FLUX_WINDOW = 20 * GLOBAL_MULTIPLIER;
const MIN_ONSET_INTERVAL_SEC = 0.15 * GLOBAL_MULTIPLIER;
const FLUX_THRESHOLD_OFFSET = 0.08 * GLOBAL_MULTIPLIER;
const BASS_BAND_END_RATIO = 0.15 * GLOBAL_MULTIPLIER;
const MID_BAND_END_RATIO = 0.5 * GLOBAL_MULTIPLIER;
const TREBLE_BAND_END_RATIO = 0.8 * GLOBAL_MULTIPLIER;
const DEFAULT_FLUX_THRESHOLD = 0.1 * GLOBAL_MULTIPLIER;
const MIN_FLUX_HISTORY_LENGTH = 3 * GLOBAL_MULTIPLIER;
const MAX_FLUX_FACTOR = 1.3 * GLOBAL_MULTIPLIER;
const FLUX_FACTOR_MULTIPLIER = 0.2 * GLOBAL_MULTIPLIER;
const CENTROID_NORMALIZATION_FACTOR = 0.5 * GLOBAL_MULTIPLIER;
const BASS_THRESHOLD = 0.5 * GLOBAL_MULTIPLIER;
const TREBLE_THRESHOLD = 0.45 * GLOBAL_MULTIPLIER;
const MID_THRESHOLD = 0.5 * GLOBAL_MULTIPLIER;
const CENTROID_BASS_THRESHOLD = 0.25 * GLOBAL_MULTIPLIER;
const CENTROID_TREBLE_THRESHOLD = 0.65 * GLOBAL_MULTIPLIER;
const CENTROID_MID_LOW_THRESHOLD = 0.3 * GLOBAL_MULTIPLIER;
const CENTROID_MID_HIGH_THRESHOLD = 0.6 * GLOBAL_MULTIPLIER;
const MAX_STRENGTH = 1 * GLOBAL_MULTIPLIER;
const STRENGTH_FLUX_MULTIPLIER = 0.2 * GLOBAL_MULTIPLIER;
const MAX_FLUX = 1 * GLOBAL_MULTIPLIER;
const DEFAULT_AVG_STRENGTH = 0.35 * GLOBAL_MULTIPLIER;
const DEFAULT_AVG_FLUX = 0.5 * GLOBAL_MULTIPLIER;
const BASE_DENSITY = 1.0 * GLOBAL_MULTIPLIER;
const FLUX_DENSITY_MULTIPLIER = 0.5 * GLOBAL_MULTIPLIER;
const MIN_TARGET_DENSITY = 1.0 * GLOBAL_MULTIPLIER;
const MAX_TARGET_DENSITY = 2.5 * GLOBAL_MULTIPLIER;
const HIGH_STRENGTH_THRESHOLD = 0.65 * GLOBAL_MULTIPLIER;
const LOW_STRENGTH_THRESHOLD = 0.35 * GLOBAL_MULTIPLIER;
const HIGH_STRENGTH_MULTIPLIER = 1.05 * GLOBAL_MULTIPLIER;
const LOW_STRENGTH_MULTIPLIER = 0.95 * GLOBAL_MULTIPLIER;
const MIN_TIME = 0 * GLOBAL_MULTIPLIER;
const MIN_STRENGTH_FILTER = 0.01 * GLOBAL_MULTIPLIER;

function getRMS(frame: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < frame.length; i++) sum += frame[i] * frame[i];
  return Math.sqrt(sum / frame.length);
}

function getSpectralFlux(
  current: Float32Array,
  previous: Float32Array
): number {
  let flux = 0;
  const length = Math.min(current.length, previous.length);
  for (let i = 0; i < length; i++) {
    const diff = current[i] - previous[i];
    flux += diff > 0 ? diff : 0;
  }
  return flux / length;
}

function getSpectralCentroid(frame: Float32Array): number {
  let weightedSum = 0;
  let magnitudeSum = 0;
  for (let i = 1; i < frame.length; i++) {
    const magnitude = Math.abs(frame[i]);
    weightedSum += i * magnitude;
    magnitudeSum += magnitude;
  }
  return magnitudeSum > 0 ? weightedSum / magnitudeSum : 0;
}

function getBandRatios(frame: Float32Array): {
  bass: number;
  mid: number;
  treble: number;
} {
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

function calculateFluxThreshold(fluxHist: number[]): number {
  if (fluxHist.length < MIN_FLUX_HISTORY_LENGTH) return DEFAULT_FLUX_THRESHOLD;
  const sorted = [...fluxHist].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  return median + FLUX_THRESHOLD_OFFSET;
}

function decideNoteType(
  br: number,
  mr: number,
  tr: number,
  centroid: number,
  flux: number
): NoteType {
  const fluxFactor = Math.min(
    MAX_FLUX_FACTOR,
    1 + flux * FLUX_FACTOR_MULTIPLIER
  );
  const centroidNorm = Math.min(
    1,
    centroid / (FRAME_SIZE * CENTROID_NORMALIZATION_FACTOR)
  );
  if (
    br > BASS_THRESHOLD * fluxFactor &&
    centroidNorm < CENTROID_BASS_THRESHOLD
  )
    return "bass";
  if (
    tr > TREBLE_THRESHOLD * fluxFactor &&
    centroidNorm > CENTROID_TREBLE_THRESHOLD
  )
    return "treble";
  if (
    mr > MID_THRESHOLD * fluxFactor &&
    centroidNorm > CENTROID_MID_LOW_THRESHOLD &&
    centroidNorm < CENTROID_MID_HIGH_THRESHOLD
  )
    return "mid";
  if (br > mr && br > tr) return "bass";
  if (tr > mr && tr > br) return "treble";
  if (mr > br && mr > tr) return "mid";
  return "full";
}

export const detectOnsets = (audio: Float32Array, sr: number): OnsetData[] => {
  if (!audio || audio.length < FRAME_SIZE || sr <= 0) return [];

  const onsets: OnsetData[] = [];
  const frameHistory: {
    flux: number;
    time: number;
    rms: number;
    br: number;
    mr: number;
    tr: number;
    centroid: number;
  }[] = [];
  let prevFrame = new Float32Array(FRAME_SIZE);
  let lastOnsetTime = -1;

  for (let i = 0; i + FRAME_SIZE <= audio.length; i += HOP_SIZE) {
    const frame = audio.subarray(i, i + FRAME_SIZE);
    const rms = getRMS(frame);
    const flux = getSpectralFlux(frame, prevFrame);
    const centroid = getSpectralCentroid(frame);
    const { bass: br, mid: mr, treble: tr } = getBandRatios(frame);
    const time = (i + FRAME_SIZE / 2) / sr;

    prevFrame = new Float32Array(frame);
    frameHistory.push({ flux, time, rms, br, mr, tr, centroid });
    if (frameHistory.length > FLUX_WINDOW) frameHistory.shift();

    if (frameHistory.length >= MIN_FLUX_HISTORY_LENGTH) {
      const p1 = frameHistory[frameHistory.length - 2];
      const p0 = frameHistory[frameHistory.length - 3];
      const isPeak =
        p1.flux > p0.flux &&
        p1.flux > frameHistory[frameHistory.length - 1].flux;

      if (isPeak) {
        const historyValues = frameHistory.slice(0, -2).map((p) => p.flux);
        const threshold = calculateFluxThreshold(historyValues);

        if (
          p1.flux > threshold &&
          p1.time - lastOnsetTime > MIN_ONSET_INTERVAL_SEC
        ) {
          const type = decideNoteType(
            p1.br,
            p1.mr,
            p1.tr,
            p1.centroid,
            p1.flux
          );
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

  const duration = audio.length / sr;
  if (duration <= 0) return onsets;

  const avgStrength =
    onsets.length > 0
      ? onsets.reduce((s, o) => s + o.strength, 0) / onsets.length
      : DEFAULT_AVG_STRENGTH;
  const avgFlux =
    onsets.length > 0
      ? onsets.reduce((s, o) => s + (o.flux || 0), 0) / onsets.length
      : DEFAULT_AVG_FLUX;
  const baseDensity = BASE_DENSITY + avgFlux * FLUX_DENSITY_MULTIPLIER;
  let targetDensity = Math.max(
    MIN_TARGET_DENSITY,
    Math.min(MAX_TARGET_DENSITY, baseDensity)
  );
  if (avgStrength > HIGH_STRENGTH_THRESHOLD)
    targetDensity *= HIGH_STRENGTH_MULTIPLIER;
  else if (avgStrength < LOW_STRENGTH_THRESHOLD)
    targetDensity *= LOW_STRENGTH_MULTIPLIER;

  const targetTotal = Math.floor(duration * targetDensity);
  const currentCount = onsets.length;

  if (currentCount < targetTotal) {
    const needed = targetTotal - currentCount;
    const additional = generateAdditionalNotes(
      onsets,
      duration,
      needed,
      avgStrength,
      avgFlux
    );
    if (additional.length > 0) {
      onsets.push(...additional);
      onsets.sort((a, b) => a.time - b.time);
    }
  }

  return onsets.filter(
    (o) =>
      o.time >= MIN_TIME &&
      o.time <= duration &&
      o.strength > MIN_STRENGTH_FILTER
  );
};
