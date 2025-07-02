export interface User {
  id: string
  email: string
  name: string
  image?: string
  provider: string
  createdAt: Date
  updatedAt: Date
}

export interface GameResult {
  id: string
  userId: string
  songId: string
  songName: string
  score: number
  accuracy: number
  maxCombo: number
  perfectHits: number
  goodHits: number
  missedHits: number
  duration: number
  difficulty: string
  playedAt: Date
  deviceInfo: {
    isMobile: boolean
    platform: string
    screenResolution: string
    viewportSize: string
    userAgent: string
  }
  createdAt: Date
  platform?: string
  deviceType?: string
  viewportSize?: string
  screenResolution?: string
  userAgent?: string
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
