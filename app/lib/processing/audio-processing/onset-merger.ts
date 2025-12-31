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
      // Média e máximo sem reduce
      let sumTime = 0,
        maxStrength = 0,
        sumFlux = 0,
        sumBass = 0,
        sumMid = 0,
        sumTreble = 0,
        sumEnergy = 0;
      const types: NoteType[] = [];
      for (let i = groupStart; i < groupEnd; ++i) {
        const o = onsets[i];
        sumTime += o.time;
        maxStrength = Math.max(maxStrength, o.strength);
        sumFlux += o.flux || 0;
        sumBass += o.frequency?.bass || 0;
        sumMid += o.frequency?.mid || 0;
        sumTreble += o.frequency?.treble || 0;
        sumEnergy += o.frequency?.energy || 0;
        types.push(o.type);
      }
      const len = groupEnd - groupStart;
      merged.push({
        time: sumTime / len,
        frequency: {
          bass: sumBass / len,
          mid: sumMid / len,
          treble: sumTreble / len,
          energy: sumEnergy / len,
        },
        strength: maxStrength,
        type: getDominantType(types),
        flux: sumFlux / len,
      });
    }
    groupStart = groupEnd;
  }
  return merged;
}
