import { OnsetData } from '@/lib/types/game-canvas-types';

export interface GameSession {
  file: File | null;
  noteData: OnsetData[] | null;
  artworkUrl: string | null;
}

export const gameSession: GameSession = {
  file: null,
  noteData: null,
  artworkUrl: null,
};
