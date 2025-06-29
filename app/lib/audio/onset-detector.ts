import { OnsetData, NoteType } from "../shared/types";
import { calculateBandEnergy } from "./band-energy";
import { generateAdditionalNotes } from "./additional-notes";

const FRAME_SIZE = 1024;
const HOP_SIZE = 256;
const FLUX_WINDOW = 8;
const MIN_ONSET_INTERVAL_SEC = 0.11;
const FLUX_THRESHOLD_OFFSET = 0.05;

function getRMS(frame: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < frame.length; i++) sum += frame[i] * frame[i];
  return Math.sqrt(sum / frame.length);
}

function getSpectralFlux(current: Float32Array, previous: Float32Array): number {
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

function getBandRatios(frame: Float32Array): { bass: number; mid: number; treble: number } {
  const bassEnd = Math.floor(FRAME_SIZE * 0.15);
  const midEnd = Math.floor(FRAME_SIZE * 0.5);
  const trebleEnd = Math.floor(FRAME_SIZE * 0.8);
  const bass = calculateBandEnergy(frame, 0, bassEnd);
  const mid = calculateBandEnergy(frame, bassEnd, midEnd);
  const treble = calculateBandEnergy(frame, midEnd, trebleEnd);
  const total = bass + mid + treble;
  if (total === 0) return { bass: 0, mid: 0, treble: 0 };
  return { bass: bass / total, mid: mid / total, treble: treble / total };
}

function calculateFluxThreshold(fluxHist: number[]): number {
  if (fluxHist.length < 3) return 0.1;
  const sorted = [...fluxHist].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  return median + FLUX_THRESHOLD_OFFSET;
}

function decideNoteType(br: number, mr: number, tr: number, centroid: number, flux: number): NoteType {
  const fluxFactor = Math.min(1.3, 1 + flux * 0.2);
  const centroidNorm = Math.min(1, centroid / (FRAME_SIZE * 0.5));
  if (br > 0.5 * fluxFactor && centroidNorm < 0.25) return "bass";
  if (tr > 0.45 * fluxFactor && centroidNorm > 0.65) return "treble";
  if (mr > 0.5 * fluxFactor && centroidNorm > 0.3 && centroidNorm < 0.6) return "mid";
  if (br > mr && br > tr) return "bass";
  if (tr > mr && tr > br) return "treble";
  if (mr > br && mr > tr) return "mid";
  return "full";
}

export const detectOnsets = (audio: Float32Array, sr: number): OnsetData[] => {
  if (!audio || audio.length < FRAME_SIZE || sr <= 0) return [];

  const onsets: OnsetData[] = [];
  const frameHistory: {
    flux: number; time: number; rms: number; br: number; mr: number; tr: number; centroid: number;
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

    if (frameHistory.length >= 3) {
      const p1 = frameHistory[frameHistory.length - 2];
      const p0 = frameHistory[frameHistory.length - 3];
      const isPeak = p1.flux > p0.flux && p1.flux > frameHistory[frameHistory.length - 1].flux;

      if (isPeak) {
        const historyValues = frameHistory.slice(0, -2).map(p => p.flux);
        const threshold = calculateFluxThreshold(historyValues);

        if (p1.flux > threshold && p1.time - lastOnsetTime > MIN_ONSET_INTERVAL_SEC) {
          const type = decideNoteType(p1.br, p1.mr, p1.tr, p1.centroid, p1.flux);
          const strength = Math.min(1, p1.rms * (1 + p1.flux * 0.2));
          onsets.push({
            time: p1.time,
            frequency: { bass: p1.br, mid: p1.mr, treble: p1.tr, energy: Math.min(1, p1.rms) },
            strength, type, flux: Math.min(1, p1.flux)
          });
          lastOnsetTime = p1.time;
        }
      }
    }
  }

  const duration = audio.length / sr;
  if (duration <= 0) return onsets;

  const avgStrength = onsets.length > 0 ? onsets.reduce((s, o) => s + o.strength, 0) / onsets.length : 0.35;
  const avgFlux = onsets.length > 0 ? onsets.reduce((s, o) => s + (o.flux || 0), 0) / onsets.length : 0.5;
  const baseDensity = 1.0 + avgFlux * 0.5;
  let targetDensity = Math.max(1.2, Math.min(3.0, baseDensity));
  if (avgStrength > 0.65) targetDensity *= 1.05;
  else if (avgStrength < 0.35) targetDensity *= 0.95;

  const targetTotal = Math.floor(duration * targetDensity);
  const currentCount = onsets.length;

  if (currentCount < targetTotal) {
    const needed = targetTotal - currentCount;
    const additional = generateAdditionalNotes(onsets, duration, needed, avgStrength, avgFlux);
    if (additional.length > 0) {
      onsets.push(...additional);
      onsets.sort((a, b) => a.time - b.time);
    }
  }

  return onsets.filter(o => o.time >= 0 && o.time <= duration && o.strength > 0.01);
};
