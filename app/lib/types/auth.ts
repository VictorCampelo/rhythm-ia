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
  songName: string;
  score: number;
  accuracy: number;
  perfectHits: number;
  goodHits: number;
  missedHits: number;
  maxCombo: number;
  playedAt: Date;
  difficulty: string;
  duration: number;
  deviceInfo?: GameResultDevice;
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

export interface AuthSession {
  user: User
  expires: string
}

export interface UserProfile {
  // ... (o resto do arquivo)
}
