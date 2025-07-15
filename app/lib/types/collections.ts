import { ObjectId } from "mongodb";

export interface User {
  id: string
  email: string
  name: string
  image?: string
  provider: string
  createdAt: Date
  updatedAt: Date
}

export interface Season {
  _id?: string | ObjectId;
  id: string;
  name: string;
  theme: string;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  totalSongs: number;
  rewards: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface GameResultDevice {
  isMobile: boolean;
  platform: string;
  deviceType: string;
  screenResolution: string;
  viewportSize: string;
  userAgent: string;
}

export interface GameResult {
  id: string;
  userId: string;
  songId: string;
  songName: string;
  score: number;
  accuracy: number;
  notes: {
    total: number;
    perfect: number;
    good: number;
    miss: number;
    ok: number;
    early: number;
  };
  maxCombo: number;
  playedAt: Date;
  difficulty: string;
  duration: number;
  seasonId?: string;
  deviceInfo?: GameResultDevice;
  createdAt: Date;
}

export interface GameResultWithUser extends GameResult {
  user?: User;
}

export interface UserStats {
  userId: string
  totalGamesPlayed: number
  totalScore: number
  bestScore: number
  avgAccuracy: number
  totalAccuracy: number
  maxCombo: number
  mobileGames: number
  webGames: number
  favoriteDevice: string
  createdAt: Date
  updatedAt: Date
  totalPlayTimeInSeconds: number
}

export interface Music {
  _id?: string | ObjectId;
  songId: string;
  title: string;
  artist: string;
  genre: string;
  difficulty: number;
  musicUrl: string;
  imageUrl: string;
  jsonUrl: string;
  seasonId?: string;
  season?: Season;
  duration?: number;
  lastPlayed?: Date;
  createdAt?: Date;
  updatedAt?: Date;
  userStats?: {
    hasPlayed: boolean;
    bestScore: number;
    bestAccuracy: number;
    bestRank: string | null;
    totalPlays: number;
    lastPlayed: Date | null;
    difficultyStats: {
      easy: { hasPlayed: boolean; bestScore: number; bestAccuracy: number; bestRank: string | null; totalPlays: number };
      medium: { hasPlayed: boolean; bestScore: number; bestAccuracy: number; bestRank: string | null; totalPlays: number };
      hard: { hasPlayed: boolean; bestScore: number; bestAccuracy: number; bestRank: string | null; totalPlays: number };
    };
  };
}

export interface AuthSession {
  user: User
  expires: string
}

export interface UserProfile {
  // ... (o resto do arquivo)
}

export type GameMode = 'easy' | 'normal' | 'hard' | 'custom'
