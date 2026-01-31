import { OnsetData } from '../../types/game-canvas-types';
import {
  FRAME_SIZE,
  HOLD_RMS_THRESHOLD_FACTOR,
  HOP_SIZE,
  MAX_HOLD_DURATION_SEC,
  MIN_HOLD_DURATION_SEC,
} from './constants';
import { getBandRatios, getRMS } from './features';
import {
  NoteClassificationThresholds,
  decideNoteType,
} from './note-classification';

export interface HoldNoteData extends OnsetData {
  endTime: number;
  duration: number;
}

export function detectHoldNotes(
  audio: Float32Array,
  sr: number,
  avgRMS: number,
  thresholds: NoteClassificationThresholds
): HoldNoteData[] {
  const holds: HoldNoteData[] = [];
  const rmsThreshold = avgRMS * HOLD_RMS_THRESHOLD_FACTOR;

  let isHolding = false;
  let holdStartTime = 0;
  let holdOnsets: any[] = [];

  for (let i = 0; i + FRAME_SIZE <= audio.length; i += HOP_SIZE) {
    const frame = audio.subarray(i, i + FRAME_SIZE);
    const rms = getRMS(frame);
    const time = (i + (FRAME_SIZE >> 1)) / sr;

    if (rms > rmsThreshold) {
      if (!isHolding) {
        isHolding = true;
        holdStartTime = time;
        holdOnsets = [];
      }

      const { bass, mid, treble } = getBandRatios(frame);
      holdOnsets.push({ time, rms, bass, mid, treble });
    } else {
      if (isHolding) {
        const duration = time - holdStartTime;
        if (
          duration >= MIN_HOLD_DURATION_SEC &&
          duration <= MAX_HOLD_DURATION_SEC
        ) {
          // Calcular características médias para o tipo da nota
          const avgBass =
            holdOnsets.reduce((s, o) => s + o.bass, 0) / holdOnsets.length;
          const avgMid =
            holdOnsets.reduce((s, o) => s + o.mid, 0) / holdOnsets.length;
          const avgTreble =
            holdOnsets.reduce((s, o) => s + o.treble, 0) / holdOnsets.length;
          const avgRms =
            holdOnsets.reduce((s, o) => s + o.rms, 0) / holdOnsets.length;

          const type = decideNoteType(
            avgBass,
            avgMid,
            avgTreble,
            0.5, // Centroid simplificado para hold
            0.1, // Flux baixo para hold (sustentado)
            thresholds
          );

          holds.push({
            time: holdStartTime,
            endTime: time,
            duration: duration,
            strength: Math.min(1, avgRms * 2),
            type: type,
            noteStyle: 'hold',
            flux: 0.1,
            frequency: {
              bass: avgBass,
              mid: avgMid,
              treble: avgTreble,
              energy: avgRms,
            },
          });
        }
        isHolding = false;
      }
    }
  }

  return holds;
}
