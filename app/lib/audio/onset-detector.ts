import { OnsetData, NoteType } from "../shared/types";
import { calculateBandEnergy } from "./band-energy";
import { generateAdditionalNotes } from "./additional-notes";

const FRAME_SIZE = 1024;
const HOP_SIZE = 256;
const ENERGY_WINDOW = 6;

// Calculate RMS (Root Mean Square) of a frame
function getRMS(frame: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < frame.length; i++) sum += frame[i] * frame[i];
  return Math.sqrt(sum / frame.length);
}

// Calculate normalized band energies for bass, mid, treble
function getBandRatios(frame: Float32Array): {
  bass: number;
  mid: number;
  treble: number;
} {
  const bass = calculateBandEnergy(frame, 0, Math.floor(FRAME_SIZE * 0.1));
  const mid = calculateBandEnergy(
    frame,
    Math.floor(FRAME_SIZE * 0.1),
    Math.floor(FRAME_SIZE * 0.4)
  );
  const treble = calculateBandEnergy(
    frame,
    Math.floor(FRAME_SIZE * 0.4),
    Math.floor(FRAME_SIZE * 0.8)
  );
  const total = bass + mid + treble;
  if (total === 0) return { bass: 0, mid: 0, treble: 0 };
  return { bass: bass / total, mid: mid / total, treble: treble / total };
}

// Decide note type based on band ratios and energies
function decideNoteType(
  br: number,
  mr: number,
  tr: number,
  bass: number,
  mid: number
): NoteType {
  if (br > 0.38 && bass > mid) return "bass";
  if (tr > 0.4) return "treble";
  if (mr > 0.45) return "mid";
  return "full";
}

// Main onset detection function
export const detectOnsets = (audio: Float32Array, sr: number): OnsetData[] => {
  const onsets: OnsetData[] = [];
  const energyHist: number[] = [];

  for (let i = 0; i + FRAME_SIZE <= audio.length; i += HOP_SIZE) {
    const frame = audio.subarray(i, i + FRAME_SIZE);
    const rms = getRMS(frame);
    const { bass: br, mid: mr, treble: tr } = getBandRatios(frame);

    const bass = calculateBandEnergy(frame, 0, Math.floor(FRAME_SIZE * 0.1));
    const mid = calculateBandEnergy(
      frame,
      Math.floor(FRAME_SIZE * 0.1),
      Math.floor(FRAME_SIZE * 0.4)
    );

    const time = (i + FRAME_SIZE / 2) / sr;
    energyHist.push(rms);
    if (energyHist.length > ENERGY_WINDOW) energyHist.shift();

    if (energyHist.length === ENERGY_WINDOW) {
      // Calculate average of previous energies (excluding current)
      const avgPast =
        energyHist.slice(0, -1).reduce((a, b) => a + b, 0) /
        (ENERGY_WINDOW - 1);
      const current = energyHist[energyHist.length - 1];
      let threshold = Math.max(0.012, avgPast * 1.25);
      if (br > 0.4) threshold *= 0.85;

      // Onset condition
      if (current > threshold && current > 0.018) {
        const type = decideNoteType(br, mr, tr, bass, mid);
        const baseMin = 0.25;
        const minInt = type === "bass" && br > 0.5 ? baseMin * 0.7 : baseMin;
        if (!onsets.length || time - onsets[onsets.length - 1].time >= minInt) {
          onsets.push({
            time,
            frequency: { bass: br, mid: mr, treble: tr, energy: current },
            strength: current,
            type,
          });
        }
      }
    }
  }

  // Adaptive note density
  const duration = audio.length / sr;
  const avgStrength = onsets.length
    ? onsets.reduce((sum, o) => sum + o.strength, 0) / onsets.length
    : 0.3;

  let targetDensity = 2.5;
  if (avgStrength > 0.6) targetDensity = 4.5;
  else if (avgStrength > 0.4) targetDensity = 3.5;
  else if (avgStrength < 0.3) targetDensity = 2.8;

  const targetTotal = Math.floor(duration * targetDensity);

  // Add extra notes if needed for minimum density
  if (onsets.length < targetTotal) {
    const additional = generateAdditionalNotes(
      onsets,
      duration,
      targetTotal - onsets.length,
      avgStrength
    );
    onsets.push(...additional);
    onsets.sort((a, b) => a.time - b.time);
  }

  return onsets;
};
