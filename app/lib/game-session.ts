import { OnsetData } from "./shared/types";

interface GameSession {
  file: File | null;
  noteData: OnsetData[] | null;
}

export const gameSession: GameSession = {
  file: null,
  noteData: null,
};
