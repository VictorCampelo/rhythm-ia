/**
 * Geração de Notas Adicionais para Sequências de Onsets
 *
 * Este módulo implementa a lógica para inserir notas adicionais em sequências de onsets musicais,
 * preenchendo lacunas e melhorando a distribuição rítmica para aplicações como jogos de ritmo.
 *
 * Fundamentos:
 * - Identificação de lacunas ótimas entre notas existentes para posicionamento de novas notas.
 * - Cálculo de força (strength) contextual baseada em notas próximas, com decaimento temporal.
 * - Interpolação de valores de força e flux para suavizar transições.
 * - Seleção do tipo de nota (bass, mid, treble, full) baseada no contexto das notas adjacentes.
 * - Geração de componentes harmônicos e variações para simular características naturais do áudio.
 *
 * Referências:
 * - Bello, J. P., et al. "A tutorial on onset detection in music signals." IEEE Transactions on Speech and Audio Processing, 2005.
 * - Dixon, S. "Onset detection revisited." Proceedings of the 9th International Conference on Digital Audio Effects (DAFx), 2006.
 * - https://www.audiolabs-erlangen.de/resources/MIR/FMP/C6/C6S2_OnsetSegmentation.html
 * - https://www.music-ir.org/mirex/wiki/2019:Audio_Onset_Detection
 */

import { OnsetData, NoteType } from '../../types/game-canvas-types';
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

/**
 * Boost applied to base strength calculations
 */
const STRENGTH_BOOST = 0.1;

/**
 * Multiplier for phase calculations in harmonic generation
 */
const PHASE_MULTIPLIER = 0.7;

/**
 * Factor for sine component in harmonic calculations
 */
const HARMONIC_SIN_FACTOR = 0.2;

/**
 * Factor for cosine component in harmonic calculations
 */
const HARMONIC_COS_FACTOR = 0.15;

/**
 * Multiplier for cosine phase in harmonic calculations
 */
const HARMONIC_COS_MULTIPLIER = 1.6;

/**
 * Multiplier for flux factor in variance calculations
 */
const FLUX_FACTOR_MULTIPLIER = 0.2;

/**
 * Base value for flux factor calculations
 */
const FLUX_FACTOR_BASE = 1;

/**
 * Multiplier for frequency variance calculations
 */
const FREQUENCY_VARIANCE_MULTIPLIER = 0.3;

/**
 * Multiplier for energy variance calculations
 */
const ENERGY_VARIANCE_MULTIPLIER = 0.6;

/**
 * Multiplier for strength variance calculations
 */
const STRENGTH_VARIANCE_MULTIPLIER = 0.35;

/**
 * Multiplier for flux calculations in note generation
 */
const FLUX_MULTIPLIER = 0.45;

/**
 * Primary weight for bass frequency components
 */
const BASS_WEIGHT = 0.7;

/**
 * Primary weight for mid frequency components
 */
const MID_WEIGHT = 0.7;

/**
 * Primary weight for treble frequency components
 */
const TREBLE_WEIGHT = 0.7;

/**
 * Secondary weight for bass in other note types
 */
const BASS_SECONDARY = 0.3;

/**
 * Secondary weight for mid in other note types
 */
const MID_SECONDARY = 0.3;

/**
 * Secondary weight for treble in other note types
 */
const TREBLE_SECONDARY = 0.3;

/**
 * Tertiary weight for bass in treble notes
 */
const BASS_TERTIARY = 0.1;

/**
 * Tertiary weight for treble in bass notes
 */
const TREBLE_TERTIARY = 0.1;

/**
 * Weight for full spectrum notes across all frequencies
 */
const FULL_WEIGHT = 0.45;

/**
 * Divisor for half duration calculations in gap finding
 */
const HALF_DURATION = 2;

/**
 * Divisor for strength interpolation calculations
 */
const STRENGTH_DIVISOR = 2.1;

/**
 * Divisor for flux interpolation calculations
 */
const FLUX_DIVISOR = 2.2;

/**
 * Default average strength value when no context is available
 */
const DEFAULT_AVG = 0.35;

/**
 * Default average flux value when no context is available
 */
const DEFAULT_AVG_FLUX = 0.5;

/**
 * Minimum gap threshold for considering note placement
 */
const MIN_GAP_THRESHOLD = 0.05;

/**
 * Time window size for contextual strength calculations
 */
const CONTEXT_WINDOW = 3;

/**
 * Decay factor for temporal weight calculations
 */
const TEMPORAL_DECAY = 0.8;

/**
 * Smoothing factor for strength interpolation
 */
const STRENGTH_SMOOTHING = 0.3;

/**
 * Creates a new onset data note with calculated frequency components and strength
 * @param t - Time position for the note
 * @param type - Type of note (bass, mid, treble, full)
 * @param avg - Average strength value for baseline calculations
 * @param avgFlux - Average flux value for variance calculations
 * @param contextStrength - Optional contextual strength from nearby notes
 * @returns Complete OnsetData object with calculated properties
 */
function createNote(
  t: number,
  type: NoteType,
  avg: number,
  avgFlux: number,
  contextStrength?: number
): OnsetData {
  const baseStrength = contextStrength || avg;
  const base = Math.min(
    MAX_STRENGTH,
    Math.max(MIN_STRENGTH, baseStrength + STRENGTH_BOOST)
  );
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
    strength: Math.max(
      MIN_STRENGTH,
      Math.min(MAX_STRENGTH, base + varc * STRENGTH_VARIANCE_MULTIPLIER)
    ),
    type,
    flux: Math.max(0, avgFlux * FLUX_MULTIPLIER),
  };
}

/**
 * Calculates contextual strength based on nearby notes within a time window
 * @param notes - Array of existing notes to analyze
 * @param targetTime - Target time position to calculate strength for
 * @param windowSize - Size of the time window to consider (default: CONTEXT_WINDOW)
 * @returns Weighted average strength based on nearby notes
 */
function getContextualStrength(
  notes: OnsetData[],
  targetTime: number,
  windowSize: number = CONTEXT_WINDOW
): number {
  const nearby = notes
    .filter(n => Math.abs(n.time - targetTime) <= windowSize)
    .sort(
      (a, b) => Math.abs(a.time - targetTime) - Math.abs(b.time - targetTime)
    );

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

/**
 * Finds optimal gaps between existing notes for placing additional notes
 * @param notes - Array of existing notes
 * @param duration - Total duration of the audio
 * @param count - Number of gaps to find
 * @returns Array of gap objects with time, priority, and adjacent note references
 */
function findOptimalGaps(
  notes: OnsetData[],
  duration: number,
  count: number
): Array<{
  time: number;
  priority: number;
  prev?: OnsetData;
  next?: OnsetData;
}> {
  const sorted = [...notes].sort((a, b) => a.time - b.time);
  const gaps: Array<{
    time: number;
    priority: number;
    prev?: OnsetData;
    next?: OnsetData;
  }> = [];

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

/**
 * Selects appropriate note type based on adjacent notes
 * @param prev - Previous note in sequence (optional)
 * @param next - Next note in sequence (optional)
 * @returns Selected note type based on context or random selection
 */
function selectNoteType(prev?: OnsetData, next?: OnsetData): NoteType {
  if (prev && next) {
    return prev.type === next.type
      ? prev.type
      : NOTE_TYPES[randomInt(NOTE_TYPES.length)];
  }
  if (prev) return prev.type;
  if (next) return next.type;
  return NOTE_TYPES[randomInt(NOTE_TYPES.length)];
}

/**
 * Generates additional notes to fill gaps in existing note sequence
 * @param existing - Array of existing onset data notes
 * @param duration - Total duration of the audio track
 * @param count - Number of additional notes to generate
 * @param avg - Average strength value for calculations (default: DEFAULT_AVG)
 * @param avgFlux - Average flux value for calculations (default: DEFAULT_AVG_FLUX)
 * @returns Array of generated OnsetData notes
 */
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
    const contextStrength = getContextualStrength(
      existing.concat(addedNotes),
      gap.time
    );
    const interpolatedStrength =
      gap.prev && gap.next
        ? (gap.prev.strength + gap.next.strength) / STRENGTH_DIVISOR
        : contextStrength;

    const smoothedStrength =
      interpolatedStrength * (1 - STRENGTH_SMOOTHING) +
      avg * STRENGTH_SMOOTHING;

    const interpolatedFlux =
      gap.prev && gap.next
        ? (gap.prev.flux + gap.next.flux) / FLUX_DIVISOR
        : avgFlux;

    const type = selectNoteType(gap.prev, gap.next);
    const newNote = createNote(
      gap.time,
      type,
      smoothedStrength,
      interpolatedFlux,
      contextStrength
    );

    addedNotes.push(newNote);
  }

  return addedNotes;
}
