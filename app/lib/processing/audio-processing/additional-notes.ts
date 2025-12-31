import { NoteType, OnsetData } from '../../types/game-canvas-types';
import { randomInt } from '../../utils/random';

const NOTE_TYPES: NoteType[] = [
  'bass',
  'bass',
  'bass',
  'mid',
  'treble',
  'full',
];

const MAX_STRENGTH = 0.85;
const MIN_STRENGTH = 0.15;
const STRENGTH_BOOST = 0.1;
const PHASE_MULTIPLIER = 0.7;
const HARMONIC_SIN_FACTOR = 0.2;
const HARMONIC_COS_FACTOR = 0.15;
const HARMONIC_COS_MULTIPLIER = 1.6;
const FLUX_FACTOR_MULTIPLIER = 0.2;
const FREQUENCY_VARIANCE_MULTIPLIER = 0.3;
const ENERGY_VARIANCE_MULTIPLIER = 0.6;
const STRENGTH_VARIANCE_MULTIPLIER = 0.35;
const FLUX_MULTIPLIER = 0.45;
const DEFAULT_AVG = 0.35;
const DEFAULT_AVG_FLUX = 0.5;
const MIN_GAP_THRESHOLD = 0.05;
const CONTEXT_WINDOW = 3;
const TEMPORAL_DECAY = 0.8;
const STRENGTH_SMOOTHING = 0.3;

const FREQ_WEIGHTS: Record<
  NoteType,
  { bass: number; mid: number; treble: number }
> = {
  bass: { bass: 0.7, mid: 0.3, treble: 0.1 },
  mid: { bass: 0.3, mid: 0.7, treble: 0.3 },
  treble: { bass: 0.1, mid: 0.3, treble: 0.7 },
  full: { bass: 0.45, mid: 0.45, treble: 0.45 },
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function createNote(
  t: number,
  type: NoteType,
  avg: number,
  avgFlux: number,
  contextStrength?: number
): OnsetData {
  const base = clamp(
    (contextStrength ?? avg) + STRENGTH_BOOST,
    MIN_STRENGTH,
    MAX_STRENGTH
  );
  const phase = t * PHASE_MULTIPLIER;
  const harmonicFactor =
    Math.sin(phase) * HARMONIC_SIN_FACTOR +
    Math.cos(phase * HARMONIC_COS_MULTIPLIER) * HARMONIC_COS_FACTOR;
  const variance =
    (base + harmonicFactor) * (1 + avgFlux * FLUX_FACTOR_MULTIPLIER);
  const weights = FREQ_WEIGHTS[type];

  return {
    time: t,
    frequency: {
      bass: Math.max(
        0,
        weights.bass + variance * FREQUENCY_VARIANCE_MULTIPLIER
      ),
      mid: Math.max(0, weights.mid + variance * FREQUENCY_VARIANCE_MULTIPLIER),
      treble: Math.max(
        0,
        weights.treble + variance * FREQUENCY_VARIANCE_MULTIPLIER
      ),
      energy: Math.max(0, base + variance * ENERGY_VARIANCE_MULTIPLIER),
    },
    strength: clamp(
      base + variance * STRENGTH_VARIANCE_MULTIPLIER,
      MIN_STRENGTH,
      MAX_STRENGTH
    ),
    type,
    flux: Math.max(0, avgFlux * FLUX_MULTIPLIER),
  };
}

function getContextualStrength(notes: OnsetData[], targetTime: number): number {
  if (notes.length === 0) return DEFAULT_AVG;

  let weightedSum = 0;
  let totalWeight = 0;

  for (const note of notes) {
    const distance = Math.abs(note.time - targetTime);
    if (distance > CONTEXT_WINDOW) continue;
    const weight = Math.pow(TEMPORAL_DECAY, distance);
    weightedSum += note.strength * weight;
    totalWeight += weight;
  }

  return totalWeight > 0 ? weightedSum / totalWeight : DEFAULT_AVG;
}

interface Gap {
  time: number;
  size: number;
  prev?: OnsetData;
  next?: OnsetData;
}

function findOptimalGaps(
  notes: OnsetData[],
  duration: number,
  count: number
): Gap[] {
  if (notes.length === 0) {
    return Array.from({ length: count }, (_, i) => ({
      time: (duration * (i + 1)) / (count + 1),
      size: duration / (count + 1),
    }));
  }

  const sorted = [...notes].sort((a, b) => a.time - b.time);
  const gaps: Gap[] = [];

  if (sorted[0].time > MIN_GAP_THRESHOLD) {
    gaps.push({
      time: sorted[0].time / 2,
      size: sorted[0].time,
      next: sorted[0],
    });
  }

  for (let i = 0; i < sorted.length - 1; i++) {
    const gapSize = sorted[i + 1].time - sorted[i].time;
    if (gapSize > MIN_GAP_THRESHOLD) {
      gaps.push({
        time: sorted[i].time + gapSize / 2,
        size: gapSize,
        prev: sorted[i],
        next: sorted[i + 1],
      });
    }
  }

  const lastNote = sorted[sorted.length - 1];
  const lastGap = duration - lastNote.time;
  if (lastGap > MIN_GAP_THRESHOLD) {
    gaps.push({
      time: lastNote.time + lastGap / 2,
      size: lastGap,
      prev: lastNote,
    });
  }

  return gaps.sort((a, b) => b.size - a.size).slice(0, count);
}

function selectNoteType(prev?: OnsetData, next?: OnsetData): NoteType {
  if (prev?.type === next?.type && prev) return prev.type;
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
  const allNotes = [...existing];
  const result: OnsetData[] = [];

  for (const gap of gaps) {
    const contextStrength = getContextualStrength(allNotes, gap.time);

    const interpolatedStrength =
      gap.prev && gap.next
        ? (gap.prev.strength + gap.next.strength) / 2.1
        : contextStrength;

    const smoothedStrength =
      interpolatedStrength * (1 - STRENGTH_SMOOTHING) +
      avg * STRENGTH_SMOOTHING;

    const interpolatedFlux =
      gap.prev && gap.next ? (gap.prev.flux + gap.next.flux) / 2.2 : avgFlux;

    const type = selectNoteType(gap.prev, gap.next);
    const note = createNote(
      gap.time,
      type,
      smoothedStrength,
      interpolatedFlux,
      contextStrength
    );

    result.push(note);
    allNotes.push(note);
  }

  return result;
}
