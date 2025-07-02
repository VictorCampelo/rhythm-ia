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
}

export interface AuthSession {
  user: User
  expires: string
}
