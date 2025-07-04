import { getGameResultsCollection } from "../database/collections";
import { GameResult } from "../types/auth";

export interface LeaderboardFilters {
  period?: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'all_time';
  platform?: 'mobile' | 'web' | 'all';
  page?: number;
  limit?: number;
}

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

    return results
  }

  static async getUserBestScores(userId: string): Promise<GameResult[]> {
    const gameResultsCollection = await getGameResultsCollection()
    const results = await gameResultsCollection
      .aggregate<GameResult>([
        { $match: { userId } },
        { $sort: { score: -1 } },
        { $group: { _id: '$songId', bestScore: { $first: '$$ROOT' } } },
        { $replaceRoot: { newRoot: '$bestScore' } },
        { $sort: { score: -1 } },
        { $limit: 10 }
      ])
      .toArray()

    return results
  }

  private static getDateRange(period: LeaderboardFilters['period']) {
    const now = new Date();
    const startDate = new Date(now);

    switch (period) {
      case 'daily':
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'weekly':
        startDate.setDate(now.getDate() - now.getDay());
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'monthly':
        startDate.setDate(1);
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'yearly':
        startDate.setMonth(0, 1);
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'all_time':
        return {};
      default:
        return {};
    }

    return { playedAt: { $gte: startDate } };
  }

  static async getLeaderboard(filters: LeaderboardFilters) {
    const gameResultsCollection = await getGameResultsCollection()
    const dateFilter = this.getDateRange(filters.period)

    const platformFilter = filters.platform && filters.platform !== 'all'
      ? { 'deviceInfo.isMobile': filters.platform === 'mobile' }
      : {}

    const query = { ...dateFilter, ...platformFilter }
    const page = filters.page || 1
    const limit = filters.limit || 10
    const skip = (page - 1) * limit

    const results = await gameResultsCollection
      .aggregate<GameResult>([
        { $match: query },
        { $sort: { score: -1 } },
        { $group: { _id: '$userId', bestScore: { $first: '$$ROOT' } } },
        { $replaceRoot: { newRoot: '$bestScore' } },
        { $sort: { score: -1 } },
        { $skip: skip },
        { $limit: limit }
      ])
      .toArray()

    return results
  }

  static async getLeaderboardForSong(songId: string, filters: LeaderboardFilters) {
    const gameResultsCollection = await getGameResultsCollection()
    const dateFilter = this.getDateRange(filters.period)

    const platformFilter = filters.platform && filters.platform !== 'all'
      ? { 'deviceInfo.isMobile': filters.platform === 'mobile' }
      : {}

    const query = { songId, ...dateFilter, ...platformFilter }
    const page = filters.page || 1
    const limit = filters.limit || 10
    const skip = (page - 1) * limit

    const results = await gameResultsCollection
      .aggregate<GameResult>([
        { $match: query },
        { $sort: { score: -1 } },
        { $group: { _id: '$userId', bestScore: { $first: '$$ROOT' } } },
        { $replaceRoot: { newRoot: '$bestScore' } },
        { $sort: { score: -1 } },
        { $skip: skip },
        { $limit: limit }
      ])
      .toArray()

    return results
  }

  static async getGameResultById(resultId: string): Promise<GameResult | null> {
    const gameResultsCollection = await getGameResultsCollection()
    const result = await gameResultsCollection.findOne({ id: resultId })
    return result
  }

  static async getCommunityFeed(limit = 20): Promise<GameResult[]> {
    const gameResultsCollection = await getGameResultsCollection()
    const results = await gameResultsCollection
      .find()
      .sort({ playedAt: -1 })
      .limit(limit)
      .toArray()

    return results
  }

  static async getSongsStats() {
    const gameResultsCollection = await getGameResultsCollection()
    const stats = await gameResultsCollection.aggregate([
      {
        $group: {
          _id: '$songId',
          totalPlays: { $sum: 1 },
          avgScore: { $avg: '$score' },
          avgAccuracy: { $avg: '$accuracy' },
          sRanks: {
            $sum: {
              $cond: [ { $and: [ { $gte: ['$accuracy', 98] }, { $gte: ['$score', 90000] } ] }, 1, 0 ]
            }
          }
        }
      },
      {
        $sort: { totalPlays: -1 }
      }
    ]).toArray();

    return stats;
  }
}
