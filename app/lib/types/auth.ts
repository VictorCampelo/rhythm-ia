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
  deviceInfo?: GameResultDevice;
  resultHash?: string;
  challengeToken?: string;
  createdAt: Date;
}

export interface GameResultWithUser extends GameResult {
  user?: User;
}

export interface GameChallenge {
  token: string;
  userId: string;
  songId: string;
  expires: Date;
  used: boolean;
  createdAt: Date;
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
  createdAt?: Date;
  updatedAt?: Date;
}

export interface AuthSession {
  user: User
  expires: string
}

export interface UserProfile {
  // ... (o resto do arquivo)
}
