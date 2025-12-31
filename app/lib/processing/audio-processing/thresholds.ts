import { MIN_FLUX_HISTORY_LENGTH } from './constants';

/**
 * Calcula o threshold de flux baseado no histórico
 */
export function calculateFluxThreshold(
  fluxHist: number[],
  len: number,
  FLUX_THRESHOLD_OFFSET: number,
  DEFAULT_FLUX_THRESHOLD: number
): number {
  if (len < MIN_FLUX_HISTORY_LENGTH) return DEFAULT_FLUX_THRESHOLD;
  // Mediana rápida (histórico pequeno)
  const sorted = fluxHist.slice(0, len).sort((a, b) => a - b);
  const median = sorted[Math.floor(len / 2)];
  return median + FLUX_THRESHOLD_OFFSET;
}
