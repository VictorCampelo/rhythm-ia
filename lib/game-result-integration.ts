import { GameResult } from './types/auth'

export interface GameResultData {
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
}

export async function saveGameResult(gameData: GameResultData): Promise<GameResult | null> {
  try {
    const response = await fetch('/api/game-results', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(gameData),
    })

    if (!response.ok) {
      console.error('Failed to save game result')
      return null
    }

    return await response.json()
  } catch (error) {
    console.error('Error saving game result:', error)
    return null
  }
}

export function formatGameResult(
  songId: string,
  songName: string,
  score: number,
  accuracy: number,
  maxCombo: number,
  perfectHits: number,
  goodHits: number,
  missedHits: number,
  duration: number,
  difficulty: string
): GameResultData {
  return {
    songId,
    songName,
    score,
    accuracy,
    maxCombo,
    perfectHits,
    goodHits,
    missedHits,
    duration,
    difficulty
  }
}
