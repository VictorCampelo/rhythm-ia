import { NoteType, OnsetData } from '../../types/game-canvas-types';

/**
 * Mescla onsets próximos temporalmente para reduzir duplicatas
 */
function getDominantType(types: NoteType[]): NoteType {
  if (types.includes('full')) return 'full';
  if (types.includes('bass')) return 'bass';
  if (types.includes('mid')) return 'mid';
  if (types.includes('treble')) return 'treble';
  return types[0];
}

export function mergeCloseOnsets(
  onsets: OnsetData[],
  minInterval: number
): OnsetData[] {
  if (onsets.length === 0) return [];
  const merged: OnsetData[] = [];
  let groupStart = 0;
  let groupEnd = 0;
  const n = onsets.length;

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
      let maxStrength = 0,
        maxFlux = 0,
        weightedBass = 0,
        weightedMid = 0,
        weightedTreble = 0,
        weightedEnergy = 0,
        totalWeight = 0;
      const types: NoteType[] = [];
      let representative = onsets[groupStart];
      let bestRepresentativeScore = -Infinity;

      for (let i = groupStart; i < groupEnd; ++i) {
        const o = onsets[i];
        const weight = Math.max(0.001, o.strength + (o.flux || 0) * 0.75);
        const representativeScore = o.strength + (o.flux || 0) * 1.5;

        if (representativeScore > bestRepresentativeScore) {
          representative = o;
          bestRepresentativeScore = representativeScore;
        }

        maxStrength = Math.max(maxStrength, o.strength);
        maxFlux = Math.max(maxFlux, o.flux || 0);
        weightedBass += (o.frequency?.bass || 0) * weight;
        weightedMid += (o.frequency?.mid || 0) * weight;
        weightedTreble += (o.frequency?.treble || 0) * weight;
        weightedEnergy += (o.frequency?.energy || 0) * weight;
        totalWeight += weight;
        types.push(o.type);
      }

      const safeWeight = totalWeight || 1;
      merged.push({
        time: representative.time,
        frequency: {
          bass: weightedBass / safeWeight,
          mid: weightedMid / safeWeight,
          treble: weightedTreble / safeWeight,
          energy: weightedEnergy / safeWeight,
        },
        strength: maxStrength,
        type: getDominantType(types),
        flux: maxFlux,
      });
    }
    groupStart = groupEnd;
  }
  return merged;
}
