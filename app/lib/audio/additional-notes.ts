import { OnsetData, NoteType } from "../shared/types";
import { randomInt } from "../utils/random";

const NOTE_TYPES: NoteType[] = ["bass", "bass", "bass", "mid", "treble", "full"];

function createNote(t: number, type: NoteType, avg: number, avgFlux: number): OnsetData {
  const base = Math.min(0.85, avg + 0.1);
  const phase = t * 0.7;
  const harmonicFactor = Math.sin(phase) * 0.2 + Math.cos(phase * 1.6) * 0.15;
  const fluxFactor = 1 + (avgFlux * 0.2);
  const varc = (base + harmonicFactor) * fluxFactor;
  const mod = {
    bass: { bass: 0.7, mid: 0.3, treble: 0.1 }, mid: { bass: 0.3, mid: 0.7, treble: 0.3 },
    treble: { bass: 0.1, mid: 0.3, treble: 0.7 }, full: { bass: 0.45, mid: 0.45, treble: 0.45 },
  }[type];
  return {
    time: t,
    frequency: { bass: mod.bass + varc * 0.3, mid: mod.mid + varc * 0.3,
      treble: mod.treble + varc * 0.3, energy: base + varc * 0.6,
    },
    strength: base + varc * 0.35, type, flux: avgFlux * 0.45
  };
}

function findLargestGap(notes: OnsetData[], duration: number): { time: number, prev?: OnsetData, next?: OnsetData } {
  let largestGap = 0;
  let insertTime = duration / 2;
  let prevNote: OnsetData | undefined = undefined;
  let nextNote: OnsetData | undefined = undefined;

  const sorted = [...notes].sort((a, b) => a.time - b.time);

  if (sorted.length === 0) return { time: insertTime };

  if (sorted[0].time > largestGap) {
    largestGap = sorted[0].time;
    insertTime = largestGap / 2;
    nextNote = sorted[0];
  }

  for (let i = 0; i < sorted.length - 1; i++) {
    const gap = sorted[i+1].time - sorted[i].time;
    if (gap > largestGap) {
      largestGap = gap;
      insertTime = sorted[i].time + gap / 2;
      prevNote = sorted[i];
      nextNote = sorted[i+1];
    }
  }

  if (duration - sorted[sorted.length - 1].time > largestGap) {
    insertTime = (duration + sorted[sorted.length - 1].time) / 2;
    prevNote = sorted[sorted.length - 1];
    nextNote = undefined;
  }

  return { time: insertTime, prev: prevNote, next: nextNote };
}

export function generateAdditionalNotes(
  existing: OnsetData[],
  duration: number,
  count: number,
  avg = 0.35,
  avgFlux = 0.5
): OnsetData[] {
  const allNotes = [...existing];
  const addedNotes: OnsetData[] = [];

  for (let i = 0; i < count; i++) {
    const { time, prev, next } = findLargestGap(allNotes, duration);

    const strength = ((prev?.strength ?? avg) + (next?.strength ?? avg)) / 2.1;
    const flux = ((prev?.flux ?? avgFlux) + (next?.flux ?? avgFlux)) / 2.2;
    const type = prev?.type || next?.type || NOTE_TYPES[randomInt(NOTE_TYPES.length)];

    const newNote = createNote(time, type, strength, flux);
    allNotes.push(newNote);
    addedNotes.push(newNote);
  }

  return addedNotes;
}
