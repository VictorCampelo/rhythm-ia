import { OnsetData, NoteType } from "../shared/types";
import { randomInt } from "../utils/random";

const NOTE_TYPES: NoteType[] = [
  "bass",
  "bass",
  "bass",
  "mid",
  "treble",
  "full",
];
const MAX_STRENGTH = 0.85;
const MIN_STRENGTH = 0.15;
const STRENGTH_BOOST = 0.1;
const PHASE_MULTIPLIER = 0.7;
const HARMONIC_SIN_FACTOR = 0.2;
const HARMONIC_COS_FACTOR = 0.15;
const HARMONIC_COS_MULTIPLIER = 1.6;
const FLUX_FACTOR_MULTIPLIER = 0.2;
const FLUX_FACTOR_BASE = 1;
const FREQUENCY_VARIANCE_MULTIPLIER = 0.3;
const ENERGY_VARIANCE_MULTIPLIER = 0.6;
const STRENGTH_VARIANCE_MULTIPLIER = 0.35;
const FLUX_MULTIPLIER = 0.45;
const BASS_WEIGHT = 0.7;
const MID_WEIGHT = 0.7;
const TREBLE_WEIGHT = 0.7;
const BASS_SECONDARY = 0.3;
const MID_SECONDARY = 0.3;
const TREBLE_SECONDARY = 0.3;
const BASS_TERTIARY = 0.1;
const TREBLE_TERTIARY = 0.1;
const FULL_WEIGHT = 0.45;
const HALF_DURATION = 2;
const STRENGTH_DIVISOR = 2.1;
const FLUX_DIVISOR = 2.2;
const DEFAULT_AVG = 0.35;
const DEFAULT_AVG_FLUX = 0.5;
const MIN_GAP_THRESHOLD = 0.05;
const CONTEXT_WINDOW = 3;
const TEMPORAL_DECAY = 0.8;
const STRENGTH_SMOOTHING = 0.3;

function createNote(
  t: number,
  type: NoteType,
  avg: number,
  avgFlux: number,
  contextStrength?: number
): OnsetData {
  const baseStrength = contextStrength || avg;
  const base = Math.min(MAX_STRENGTH, Math.max(MIN_STRENGTH, baseStrength + STRENGTH_BOOST));
  const phase = t * PHASE_MULTIPLIER;
  const harmonicFactor =
    Math.sin(phase) * HARMONIC_SIN_FACTOR +
    Math.cos(phase * HARMONIC_COS_MULTIPLIER) * HARMONIC_COS_FACTOR;
  const fluxFactor = FLUX_FACTOR_BASE + avgFlux * FLUX_FACTOR_MULTIPLIER;
  const varc = (base + harmonicFactor) * fluxFactor;
  const mod = {
    bass: { bass: BASS_WEIGHT, mid: BASS_SECONDARY, treble: BASS_TERTIARY },
    mid: { bass: MID_SECONDARY, mid: MID_WEIGHT, treble: MID_SECONDARY },
    treble: {
      bass: TREBLE_TERTIARY,
      mid: TREBLE_SECONDARY,
      treble: TREBLE_WEIGHT,
    },
    full: { bass: FULL_WEIGHT, mid: FULL_WEIGHT, treble: FULL_WEIGHT },
  }[type];
  return {
    time: t,
    frequency: {
      bass: Math.max(0, mod.bass + varc * FREQUENCY_VARIANCE_MULTIPLIER),
      mid: Math.max(0, mod.mid + varc * FREQUENCY_VARIANCE_MULTIPLIER),
      treble: Math.max(0, mod.treble + varc * FREQUENCY_VARIANCE_MULTIPLIER),
      energy: Math.max(0, base + varc * ENERGY_VARIANCE_MULTIPLIER),
    },
    strength: Math.max(MIN_STRENGTH, Math.min(MAX_STRENGTH, base + varc * STRENGTH_VARIANCE_MULTIPLIER)),
    type,
    flux: Math.max(0, avgFlux * FLUX_MULTIPLIER),
  };
}

function getContextualStrength(
  notes: OnsetData[],
  targetTime: number,
  windowSize: number = CONTEXT_WINDOW
): number {
  const nearby = notes
    .filter(n => Math.abs(n.time - targetTime) <= windowSize)
    .sort((a, b) => Math.abs(a.time - targetTime) - Math.abs(b.time - targetTime));

  if (nearby.length === 0) return DEFAULT_AVG;

  let weightedSum = 0;
  let totalWeight = 0;

  for (const note of nearby) {
    const distance = Math.abs(note.time - targetTime);
    const weight = Math.pow(TEMPORAL_DECAY, distance);
    weightedSum += note.strength * weight;
    totalWeight += weight;
  }

  return totalWeight > 0 ? weightedSum / totalWeight : DEFAULT_AVG;
}

function findOptimalGaps(
  notes: OnsetData[],
  duration: number,
  count: number
): Array<{ time: number; priority: number; prev?: OnsetData; next?: OnsetData }> {
  const sorted = [...notes].sort((a, b) => a.time - b.time);
  const gaps: Array<{ time: number; priority: number; prev?: OnsetData; next?: OnsetData }> = [];

  if (sorted.length === 0) {
    for (let i = 0; i < count; i++) {
      gaps.push({
        time: (duration * (i + 1)) / (count + 1),
        priority: 1,
      });
    }
    return gaps;
  }

  if (sorted[0].time > MIN_GAP_THRESHOLD) {
    gaps.push({
      time: sorted[0].time / HALF_DURATION,
      priority: sorted[0].time,
      next: sorted[0],
    });
  }

  for (let i = 0; i < sorted.length - 1; i++) {
    const gap = sorted[i + 1].time - sorted[i].time;
    if (gap > MIN_GAP_THRESHOLD) {
      gaps.push({
        time: sorted[i].time + gap / HALF_DURATION,
        priority: gap,
        prev: sorted[i],
        next: sorted[i + 1],
      });
    }
  }

  const lastGap = duration - sorted[sorted.length - 1].time;
  if (lastGap > MIN_GAP_THRESHOLD) {
    gaps.push({
      time: (duration + sorted[sorted.length - 1].time) / HALF_DURATION,
      priority: lastGap,
      prev: sorted[sorted.length - 1],
    });
  }

  return gaps.sort((a, b) => b.priority - a.priority).slice(0, count);
}

function selectNoteType(prev?: OnsetData, next?: OnsetData): NoteType {
  if (prev && next) {
    return prev.type === next.type ? prev.type : NOTE_TYPES[randomInt(NOTE_TYPES.length)];
  }
  if (prev) return prev.type;
  if (next) return next.type;
  return NOTE_TYPES[randomInt(NOTE_TYPES.length)];
}

export function generateAdditionalNotes(
  existing: OnsetData[],
  duration: number,
  count: number,
  avg = DEFAULT_AVG,
  avgFlux = DEFAULT_AVG_FLUX
): OnsetData[] {
  if (count <= 0 || duration <= 0) return [];

  const gaps = findOptimalGaps(existing, duration, count);
  const addedNotes: OnsetData[] = [];

  for (const gap of gaps) {
    const contextStrength = getContextualStrength(existing.concat(addedNotes), gap.time);
    const interpolatedStrength = gap.prev && gap.next
      ? (gap.prev.strength + gap.next.strength) / STRENGTH_DIVISOR
      : contextStrength;

    const smoothedStrength = interpolatedStrength * (1 - STRENGTH_SMOOTHING) + avg * STRENGTH_SMOOTHING;

    const interpolatedFlux = gap.prev && gap.next
      ? (gap.prev.flux + gap.next.flux) / FLUX_DIVISOR
      : avgFlux;

    const type = selectNoteType(gap.prev, gap.next);
    const newNote = createNote(gap.time, type, smoothedStrength, interpolatedFlux, contextStrength);

    addedNotes.push(newNote);
  }

  return addedNotes;
}
