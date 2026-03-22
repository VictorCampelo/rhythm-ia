import { Document } from 'mongodb';
import {
  getGameResultsCollection,
  getMusicsCollection,
  getUsersCollection,
} from '../database/collections';
import { GameResult, GameResultWithUser } from '../types/collections';
import { calculateRank } from '../utils/game-utils';

export type LeaderboardFilters = {
  period?: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'all_time';
  platform?: 'all' | 'web' | 'mobile';
  page?: number;
  limit?: number;
};

export class GameResultService {
  static async saveGameResult(
    resultData: Omit<GameResult, 'id' | 'createdAt'>
  ): Promise<GameResult> {
    const gameResultsCollection = await getGameResultsCollection();

    const result: GameResult = {
      id: `${resultData.userId}-${Date.now()}`,
      ...resultData,
      createdAt: new Date(),
    };

    await gameResultsCollection.insertOne(result);
    return result;
  }

  static async getUserGameHistory(
    userId: string,
    limit = 5,
    page = 1
  ): Promise<{ results: GameResult[]; total: number }> {
    const gameResultsCollection = await getGameResultsCollection();
    const query = { userId };
    const results = await gameResultsCollection
      .find(query, {
        projection: {
          'deviceInfo.userAgent': 0,
        },
      })
      .sort({ playedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray();

    const total = await gameResultsCollection.countDocuments(query);

    return { results, total };
  }

  static async getUserBestScores(userId: string): Promise<GameResult[]> {
    const gameResultsCollection = await getGameResultsCollection();
    const results = await gameResultsCollection
      .aggregate<GameResult>([
        { $match: { userId } },
        { $sort: { score: -1 } },
        { $group: { _id: '$songId', bestScore: { $first: '$$ROOT' } } },
        { $replaceRoot: { newRoot: '$bestScore' } },
        {
          $project: {
            'deviceInfo.userAgent': 0,
          },
        },
        { $sort: { score: -1 } },
        { $limit: 10 },
      ])
      .toArray();

    return results;
  }

  static async getLeaderboard(filters: LeaderboardFilters = {}) {
    const {
      period = 'all_time',
      platform = 'all',
      page = 1,
      limit = 10,
    } = filters;

    const gameResultsCollection = await getGameResultsCollection();
    const usersCollection = await getUsersCollection();

    const dateFilter = this.getDateRange(period);

    const platformFilter =
      platform !== 'all'
        ? { 'deviceInfo.isMobile': platform === 'mobile' }
        : {};

    const pipeline: Document[] = [
      { $match: { ...dateFilter, ...platformFilter } },
      {
        $group: {
          _id: '$userId',
          score: { $sum: '$score' },
          totalGames: { $sum: 1 },
          avgAccuracy: { $avg: '$accuracy' },
          lastPlayed: { $max: '$playedAt' },
        },
      },
      { $sort: { score: -1 } },
      { $skip: (page - 1) * limit },
      { $limit: limit },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: 'id',
          as: 'user',
        },
      },
      {
        $unwind: { path: '$user', preserveNullAndEmptyArrays: true },
      },
      {
        $project: {
          score: 1,
          totalGames: 1,
          accuracy: '$avgAccuracy',
          lastPlayed: 1,
          userId: '$user.id',
          user: {
            id: '$user.id',
            name: '$user.name',
            image: '$user.image',
          },
        },
      },
    ];

    const results = await gameResultsCollection.aggregate(pipeline).toArray();
    const total = await usersCollection.countDocuments();

    return {
      leaderboard: results,
      totalPages: Math.ceil(total / limit),
    };
  }

  static async getLeaderboardForSong(
    songId: string,
    filters: LeaderboardFilters
  ) {
    const gameResultsCollection = await getGameResultsCollection();
    const dateFilter = this.getDateRange(filters.period);

    const platformFilter =
      filters.platform && filters.platform !== 'all'
        ? { 'deviceInfo.isMobile': filters.platform === 'mobile' }
        : {};

    const query: any = { songId, ...dateFilter, ...platformFilter };

    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const skip = (page - 1) * limit;

    const results = await gameResultsCollection
      .aggregate<GameResult>([
        { $match: query },
        { $sort: { score: -1 } },
        { $group: { _id: '$userId', bestScore: { $first: '$$ROOT' } } },
        { $replaceRoot: { newRoot: '$bestScore' } },
        { $sort: { score: -1 } },
        { $skip: skip },
        { $limit: limit },
        {
          $lookup: {
            from: 'users',
            localField: 'userId',
            foreignField: 'id',
            as: 'user',
          },
        },
        { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            id: 1,
            songId: 1,
            songName: 1,
            score: 1,
            accuracy: 1,
            notes: 1,
            maxCombo: 1,
            playedAt: 1,
            difficulty: 1,
            duration: 1,
            deviceInfo: {
              isMobile: 1,
              platform: 1,
              deviceType: 1,
              screenResolution: 1,
              viewportSize: 1,
            },
            createdAt: 1,
            userId: '$user.id',
            user: {
              id: '$user.id',
              name: '$user.name',
              image: '$user.image',
            },
          },
        },
      ])
      .toArray();

    const total = await gameResultsCollection.countDocuments(query);

    return {
      leaderboard: results,
      totalPages: Math.ceil(total / limit),
    };
  }

  static async getGameResultById(resultId: string): Promise<GameResult | null> {
    const gameResultsCollection = await getGameResultsCollection();
    const result = await gameResultsCollection.findOne({ id: resultId });
    return result;
  }

  static async getCommunityFeed(
    limit = 20,
    userId?: string,
    skip = 0
  ): Promise<GameResultWithUser[]> {
    const gameResultsCollection = await getGameResultsCollection();

    // Single aggregation pipeline to get all data efficiently
    const pipeline: any[] = [
      { $sort: { playedAt: -1 } },
      { $skip: skip },
      { $limit: limit },
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: 'id',
          as: 'user',
        },
      },
      { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'gameResultLikes',
          localField: 'id',
          foreignField: 'resultId',
          as: 'likes',
        },
      },
      {
        $lookup: {
          from: 'gameResultComments',
          let: { resultId: '$id' },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ['$resultId', '$$resultId'] },
                isModerated: { $ne: true },
              },
            },
          ],
          as: 'comments',
        },
      },
      {
        $project: {
          _id: 0,
          id: 1,
          songId: 1,
          songName: 1,
          score: 1,
          accuracy: 1,
          notes: 1,
          maxCombo: 1,
          playedAt: 1,
          difficulty: 1,
          duration: 1,
          deviceInfo: {
            isMobile: 1,
            platform: 1,
            deviceType: 1,
            screenResolution: 1,
            viewportSize: 1,
          },
          createdAt: 1,
          userId: '$user.id',
          user: {
            id: '$user.id',
            name: '$user.name',
            image: '$user.image',
          },
          likes: { $size: '$likes' },
          isLiked: {
            $cond: {
              if: { $ne: [userId, null] },
              then: { $in: [userId, '$likes.userId'] },
              else: false,
            },
          },
          comments: { $size: '$comments' },
        },
      },
    ];

    const results = await gameResultsCollection
      .aggregate<GameResultWithUser>(pipeline)
      .toArray();
    return results;
  }

  static async getSongsStats() {
    const musicsCollection = await getMusicsCollection();
    const publicMusics = await musicsCollection
      .find({ isPublic: true }, { projection: { songId: 1 } })
      .toArray();
    const publicSongIds = publicMusics.map(m => m.songId);
    if (publicSongIds.length === 0) return [];

    const gameResultsCollection = await getGameResultsCollection();
    const stats = await gameResultsCollection
      .aggregate([
        { $match: { songId: { $in: publicSongIds } } },
        {
          $group: {
            _id: '$songId',
            totalPlays: { $sum: 1 },
            avgScore: { $avg: '$score' },
            avgAccuracy: { $avg: '$accuracy' },
            sRanks: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $gte: ['$accuracy', 98] },
                      { $gte: ['$score', 90000] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
          },
        },
        {
          $sort: { totalPlays: -1 },
        },
      ])
      .toArray();

    return stats;
  }

  static async getUserSongStats(userId: string, songId: string) {
    const gameResultsCollection = await getGameResultsCollection();

    const userResults = await gameResultsCollection
      .find({ userId, songId })
      .sort({ score: -1 })
      .toArray();

    if (userResults.length === 0) {
      return {
        hasPlayed: false,
        bestScore: 0,
        bestAccuracy: 0,
        bestRank: null,
        totalPlays: 0,
        lastPlayed: null,
      };
    }

    const bestResult = userResults[0];
    const totalPlays = userResults.length;
    const lastPlayed = userResults[userResults.length - 1].playedAt;

    return {
      hasPlayed: true,
      bestScore: bestResult.score,
      bestAccuracy: bestResult.accuracy,
      bestRank: calculateRank(bestResult.score, bestResult.accuracy),
      totalPlays,
      lastPlayed,
    };
  }

  static async getCommunityStats() {
    try {
      const gameResultsCollection = await getGameResultsCollection();
      const usersCollection = await getUsersCollection();

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      // Use Promise.allSettled to handle potential heavy queries gracefully
      const [
        totalUsersResult,
        todayGamesResult,
        avgAccuracyResult,
        todaySRanksResult,
      ] = await Promise.allSettled([
        // Total unique users (lightweight query)
        usersCollection.countDocuments(),

        // Games played today (with timeout)
        gameResultsCollection.countDocuments({
          playedAt: { $gte: today, $lt: tomorrow },
        }),

        // Average accuracy (sample recent games to avoid heavy computation)
        gameResultsCollection
          .aggregate([
            {
              $match: {
                playedAt: {
                  $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
                },
              },
            }, // Last 7 days
            { $sample: { size: 1000 } }, // Sample to avoid heavy computation
            { $group: { _id: null, avgAccuracy: { $avg: '$accuracy' } } },
          ])
          .toArray(),

        // S-Ranks today (with conditions)
        gameResultsCollection.countDocuments({
          playedAt: { $gte: today, $lt: tomorrow },
          accuracy: { $gte: 98 },
          score: { $gte: 90000 },
        }),
      ]);

      // Process results, using fallbacks for failed queries
      const totalUsers =
        totalUsersResult.status === 'fulfilled' ? totalUsersResult.value : 0;
      const todayGames =
        todayGamesResult.status === 'fulfilled' ? todayGamesResult.value : 0;
      const avgAccuracy =
        avgAccuracyResult.status === 'fulfilled' &&
        avgAccuracyResult.value.length > 0
          ? avgAccuracyResult.value[0].avgAccuracy
          : 0;
      const todaySRanks =
        todaySRanksResult.status === 'fulfilled' ? todaySRanksResult.value : 0;

      return {
        totalUsers,
        todayGames,
        avgAccuracy: Math.round(avgAccuracy * 10) / 10, // Round to 1 decimal
        todaySRanks,
        hasData: totalUsers > 0, // Flag to show if we have any data
      };
    } catch (error) {
      console.error('Error fetching community stats:', error);
      return {
        totalUsers: 0,
        todayGames: 0,
        avgAccuracy: 0,
        todaySRanks: 0,
        hasData: false,
      };
    }
  }

  static getDateRange(period: LeaderboardFilters['period']) {
    const now = new Date();
    switch (period) {
      case 'daily':
        return { playedAt: { $gte: new Date(now.setDate(now.getDate() - 1)) } };
      case 'weekly':
        return { playedAt: { $gte: new Date(now.setDate(now.getDate() - 7)) } };
      case 'monthly':
        return {
          playedAt: { $gte: new Date(now.setMonth(now.getMonth() - 1)) },
        };
      case 'yearly':
        return {
          playedAt: { $gte: new Date(now.setFullYear(now.getFullYear() - 1)) },
        };
      default:
        return {};
    }
  }
}
