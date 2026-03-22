import { NoteType } from '../../types/game-canvas-types';
import {
  CENTROID_NORMALIZATION_FACTOR,
  FLUX_FACTOR_MULTIPLIER,
  FRAME_SIZE,
  MAX_FLUX_FACTOR,
} from './constants';

/**
 * Interface para os thresholds de classificação de notas
 */
export interface NoteClassificationThresholds {
  BASS_THRESHOLD: number;
  MID_THRESHOLD: number;
  TREBLE_THRESHOLD: number;
  CENTROID_BASS_THRESHOLD: number;
  CENTROID_TREBLE_THRESHOLD: number;
  CENTROID_MID_LOW_THRESHOLD: number;
  CENTROID_MID_HIGH_THRESHOLD: number;
  energyWeight?: number;
  centroidWeight?: number;
  fluxBoost?: number;
}

// Pesos para classificação por energia dominante
const ENERGY_WEIGHTS = {
  bass: { bass: 1.2, mid: 0.3, treble: 0.1 },
  mid: { bass: 0.3, mid: 1.0, treble: 0.3 },
  treble: { bass: 0.1, mid: 0.3, treble: 1.2 },
} as const;

const CENTROID_WEIGHT = 0.4;
const ENERGY_WEIGHT = 0.6;
const MIN_DOMINANCE_RATIO = 1.2;
const FULL_NOTE_VARIANCE_THRESHOLD = 0.15;
const DOMINANT_ENERGY_MIN = 0.4;
const DOMINANT_LEAD_MIN = 0.08;

function getDominantBandType(
  br: number,
  mr: number,
  tr: number
): Exclude<NoteType, 'full'> {
  if (br >= mr && br >= tr) return 'bass';
  if (tr >= br && tr >= mr) return 'treble';
  return 'mid';
}

/**
 * Calcula o score ponderado para cada tipo de nota
 */
function calculateNoteScores(
  br: number,
  mr: number,
  tr: number,
  centroidNorm: number,
  fluxFactor: number,
  weights: { energy: number; centroid: number }
): Record<NoteType, number> {
  const { energy: ENERGY_WEIGHT, centroid: CENTROID_WEIGHT } = weights;
  // Score baseado em energia com pesos
  const bassEnergy =
    br * ENERGY_WEIGHTS.bass.bass +
    mr * ENERGY_WEIGHTS.bass.mid +
    tr * ENERGY_WEIGHTS.bass.treble;

  const midEnergy =
    br * ENERGY_WEIGHTS.mid.bass +
    mr * ENERGY_WEIGHTS.mid.mid +
    tr * ENERGY_WEIGHTS.mid.treble;

  const trebleEnergy =
    br * ENERGY_WEIGHTS.treble.bass +
    mr * ENERGY_WEIGHTS.treble.mid +
    tr * ENERGY_WEIGHTS.treble.treble;

  // Score baseado em centroid (0 = bass, 0.5 = mid, 1 = treble)
  const bassCentroidScore = Math.max(0, 1 - centroidNorm * 2);
  const midCentroidScore = 1 - Math.abs(centroidNorm - 0.5) * 2;
  const trebleCentroidScore = Math.max(0, centroidNorm * 2 - 1);

  // Combinar scores com pesos
  const bassScore =
    (bassEnergy * ENERGY_WEIGHT + bassCentroidScore * CENTROID_WEIGHT) *
    fluxFactor;
  const midScore =
    midEnergy * ENERGY_WEIGHT + midCentroidScore * CENTROID_WEIGHT;
  const trebleScore =
    (trebleEnergy * ENERGY_WEIGHT + trebleCentroidScore * CENTROID_WEIGHT) *
    fluxFactor;

  // Full score baseado na uniformidade das energias
  const energyVariance =
    Math.abs(br - mr) + Math.abs(mr - tr) + Math.abs(br - tr);
  const fullScore = energyVariance < FULL_NOTE_VARIANCE_THRESHOLD ? 0.8 : 0.2;

  return {
    bass: bassScore,
    mid: midScore,
    treble: trebleScore,
    full: fullScore,
  };
}

/**
 * Verifica se passa nos thresholds primários
 */
function checkPrimaryThresholds(
  br: number,
  mr: number,
  tr: number,
  centroidNorm: number,
  fluxFactor: number,
  thresholds: NoteClassificationThresholds
): NoteType | null {
  const {
    BASS_THRESHOLD,
    MID_THRESHOLD,
    TREBLE_THRESHOLD,
    CENTROID_BASS_THRESHOLD,
    CENTROID_TREBLE_THRESHOLD,
    CENTROID_MID_LOW_THRESHOLD,
    CENTROID_MID_HIGH_THRESHOLD,
  } = thresholds;

  // Bass: energia alta em baixas frequências + centroid baixo
  if (
    br > BASS_THRESHOLD * fluxFactor &&
    centroidNorm < CENTROID_BASS_THRESHOLD &&
    br > mr * MIN_DOMINANCE_RATIO
  ) {
    return 'bass';
  }

  // Treble: energia alta em altas frequências + centroid alto
  if (
    tr > TREBLE_THRESHOLD * fluxFactor &&
    centroidNorm > CENTROID_TREBLE_THRESHOLD &&
    tr > mr * MIN_DOMINANCE_RATIO
  ) {
    return 'treble';
  }

  // Mid: energia média dominante + centroid na faixa média
  if (
    mr > MID_THRESHOLD * fluxFactor &&
    centroidNorm > CENTROID_MID_LOW_THRESHOLD &&
    centroidNorm < CENTROID_MID_HIGH_THRESHOLD &&
    mr > Math.max(br, tr) * 0.8
  ) {
    return 'mid';
  }

  return null;
}

/**
 * Decide o tipo de nota baseado nas características espectrais
 * Utiliza uma combinação de thresholds e scoring ponderado
 */
export function decideNoteType(
  br: number,
  mr: number,
  tr: number,
  centroid: number,
  flux: number,
  thresholds: NoteClassificationThresholds
): NoteType {
  const dominantBandType = getDominantBandType(br, mr, tr);
  const sortedBands = [br, mr, tr].sort((a, b) => b - a);
  const dominantBand = sortedBands[0];
  const secondBand = sortedBands[1] ?? 0;

  // Normalização do centroid
  const centroidNorm = Math.min(
    1,
    Math.max(0, centroid / (FRAME_SIZE * CENTROID_NORMALIZATION_FACTOR))
  );

  // Fator de flux com boost para transientes fortes
  const FLUX_BOOST_THRESHOLD = 0.5;
  const FLUX_BOOST_FACTOR = thresholds.fluxBoost || 1.15;
  const fluxFactor = Math.min(
    MAX_FLUX_FACTOR,
    1 +
      flux *
        FLUX_FACTOR_MULTIPLIER *
        (flux > FLUX_BOOST_THRESHOLD ? FLUX_BOOST_FACTOR : 1)
  );

  // Verificação primária por thresholds
  const primaryResult = checkPrimaryThresholds(
    br,
    mr,
    tr,
    centroidNorm,
    fluxFactor,
    thresholds
  );

  if (primaryResult !== null) {
    return primaryResult;
  }

  // Fallback: scoring ponderado
  const scores = calculateNoteScores(br, mr, tr, centroidNorm, fluxFactor, {
    energy: thresholds.energyWeight ?? ENERGY_WEIGHT,
    centroid: thresholds.centroidWeight ?? CENTROID_WEIGHT,
  });

  // Encontrar o tipo com maior score
  let maxScore = -Infinity;
  let bestType: NoteType = 'full';

  for (const [type, score] of Object.entries(scores) as [NoteType, number][]) {
    if (score > maxScore) {
      maxScore = score;
      bestType = type;
    }
  }

  // Se os scores estão muito próximos, retorna full
  const sortedScores = Object.values(scores).sort((a, b) => b - a);
  const shouldPreferDominantBand =
    dominantBand >= DOMINANT_ENERGY_MIN &&
    dominantBand - secondBand >= DOMINANT_LEAD_MIN;

  if (
    sortedScores[0] - sortedScores[1] < 0.1 &&
    sortedScores[1] - sortedScores[2] < 0.1
  ) {
    return shouldPreferDominantBand ? dominantBandType : 'full';
  }

  if (bestType === 'full' && shouldPreferDominantBand) {
    return dominantBandType;
  }

  return bestType;
}
