import { getGameResultsCollection } from '@/lib/database/collections'
import { GameResult } from '@/lib/types/auth'

export class GameResultService {
  static async saveGameResult(resultData: Omit<GameResult, 'id' | 'createdAt'>): Promise<GameResult> {
    const gameResultsCollection = await getGameResultsCollection()

    const result: GameResult = {
      id: `${resultData.userId}-${Date.now()}`,
      ...resultData,
      createdAt: new Date()
    }

    await gameResultsCollection.insertOne(result)
    return result
  }

  static async getUserGameHistory(userId: string, limit = 50): Promise<GameResult[]> {
    const gameResultsCollection = await getGameResultsCollection()
    const results = await gameResultsCollection
      .find({ userId })
      .sort({ playedAt: -1 })
      .limit(limit)
      .toArray()

    return results as unknown as GameResult[]
  }

  static async getUserBestScores(userId: string): Promise<GameResult[]> {
    const gameResultsCollection = await getGameResultsCollection()
    const results = await gameResultsCollection
      .aggregate([
        { $match: { userId } },
        { $sort: { score: -1 } },
        { $group: { _id: '$songId', bestScore: { $first: '$$ROOT' } } },
        { $replaceRoot: { newRoot: '$bestScore' } },
        { $sort: { score: -1 } },
        { $limit: 10 }
      ])
      .toArray()

    return results as unknown as GameResult[]
  }

  static async getLeaderboard(limit = 10): Promise<GameResult[]> {
    const gameResultsCollection = await getGameResultsCollection()
    const results = await gameResultsCollection
      .aggregate([
        { $sort: { score: -1 } },
        { $group: { _id: '$userId', bestScore: { $first: '$$ROOT' } } },
        { $replaceRoot: { newRoot: '$bestScore' } },
        { $sort: { score: -1 } },
        { $limit: limit }
      ])
      .toArray()

    return results as unknown as GameResult[]
  }
}
