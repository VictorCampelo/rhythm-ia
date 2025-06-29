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

function createNote(
  t: number,
  type: NoteType,
  avg: number,
  avgFlux: number
): OnsetData {
  const base = Math.min(MAX_STRENGTH, avg + STRENGTH_BOOST);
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
      bass: mod.bass + varc * FREQUENCY_VARIANCE_MULTIPLIER,
      mid: mod.mid + varc * FREQUENCY_VARIANCE_MULTIPLIER,
      treble: mod.treble + varc * FREQUENCY_VARIANCE_MULTIPLIER,
      energy: base + varc * ENERGY_VARIANCE_MULTIPLIER,
    },
    strength: base + varc * STRENGTH_VARIANCE_MULTIPLIER,
    type,
    flux: avgFlux * FLUX_MULTIPLIER,
  };
}

function findLargestGap(
  notes: OnsetData[],
  duration: number
): { time: number; prev?: OnsetData; next?: OnsetData } {
  let largestGap = 0;
  let insertTime = duration / HALF_DURATION;
  let prevNote: OnsetData | undefined = undefined;
  let nextNote: OnsetData | undefined = undefined;

  const sorted = [...notes].sort((a, b) => a.time - b.time);

  if (sorted.length === 0) return { time: insertTime };

  if (sorted[0].time > largestGap) {
    largestGap = sorted[0].time;
    insertTime = largestGap / HALF_DURATION;
    nextNote = sorted[0];
  }

  for (let i = 0; i < sorted.length - 1; i++) {
    const gap = sorted[i + 1].time - sorted[i].time;
    if (gap > largestGap) {
      largestGap = gap;
      insertTime = sorted[i].time + gap / HALF_DURATION;
      prevNote = sorted[i];
      nextNote = sorted[i + 1];
    }
  }

  if (duration - sorted[sorted.length - 1].time > largestGap) {
    insertTime = (duration + sorted[sorted.length - 1].time) / HALF_DURATION;
    prevNote = sorted[sorted.length - 1];
    nextNote = undefined;
  }

  return { time: insertTime, prev: prevNote, next: nextNote };
}

export function generateAdditionalNotes(
  existing: OnsetData[],
  duration: number,
  count: number,
  avg = DEFAULT_AVG,
  avgFlux = DEFAULT_AVG_FLUX
): OnsetData[] {
  const allNotes = [...existing];
  const addedNotes: OnsetData[] = [];

  for (let i = 0; i < count; i++) {
    const { time, prev, next } = findLargestGap(allNotes, duration);

    const strength =
      ((prev?.strength ?? avg) + (next?.strength ?? avg)) / STRENGTH_DIVISOR;
    const flux =
      ((prev?.flux ?? avgFlux) + (next?.flux ?? avgFlux)) / FLUX_DIVISOR;
    const type =
      prev?.type || next?.type || NOTE_TYPES[randomInt(NOTE_TYPES.length)];

    const newNote = createNote(time, type, strength, flux);
    allNotes.push(newNote);
    addedNotes.push(newNote);
  }

  return addedNotes;
}
