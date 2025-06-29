import { OnsetData, NoteType } from "../shared/types";
import { randomInt } from "../utils/random";

// More likely to generate "bass" notes, then "mid", "treble", and "full"
const NOTE_TYPES: NoteType[] = ["bass", "bass", "bass", "mid", "treble", "full"];

// Returns a random time within the audio duration
function getRandomTime(duration: number): number {
  return Math.random() * duration;
}

// Checks if the new time t is at least minGap away from all existing notes
function isTimeValid(t: number, existing: OnsetData[], minGap: number): boolean {
  return !existing.some((o) => Math.abs(o.time - t) < minGap);
}

// Creates a new OnsetData note at time t, with the given type and average strength
function createNote(t: number, type: NoteType, avg: number): OnsetData {
  const base = Math.min(0.8, avg + 0.1);
  const varc = base + Math.sin(t * 0.5) * 0.2;
  return {
    time: t,
    frequency: {
      bass: type === "bass" ? 0.5 + varc : 0.2,
      mid: type === "mid" ? 0.5 + varc : 0.25,
      treble: type === "treble" ? 0.5 + varc : 0.2,
      energy: base + varc * 0.5,
    },
    strength: base + varc * 0.3,
    type,
  };
}

// Generates additional notes to reach a target density
export function generateAdditionalNotes(
  existing: OnsetData[],
  duration: number,
  count: number,
  avg = 0.3
): OnsetData[] {
  const notes: OnsetData[] = [];
  const minGap = 0.25; // Minimum time between notes in seconds
  for (let i = 0; i < count; i++) {
    let t = 0;
    let attempts = 0;
    const maxAttempts = 100;
    // Try up to maxAttempts to find a valid time for the new note
    do {
      t = getRandomTime(duration);
      attempts++;
    } while (attempts < maxAttempts && !isTimeValid(t, existing, minGap));
    // If a valid time was found, create and add the note
    if (attempts < maxAttempts) {
      const type = NOTE_TYPES[randomInt(NOTE_TYPES.length)];
      notes.push(createNote(t, type, avg));
    }
  }
  return notes;
}
