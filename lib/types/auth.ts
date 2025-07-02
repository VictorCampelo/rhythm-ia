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
  createdAt: Date
  platform: 'mobile' | 'web'
  screenResolution: string
  viewportSize: string
  userAgent: string
  deviceType: string
}

export interface AuthSession {
  user: User
  expires: string
}
