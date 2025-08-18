import {
  getGameResultsCollection,
  getUsersCollection,
} from "../database/collections";
import { GameResult, User, GameResultWithUser } from "../types/collections";
import { Collection, Document } from "mongodb";
import { CommunityInteractionService } from "./community-interaction-service";

export type LeaderboardFilters = {
  period?: "daily" | "weekly" | "monthly" | "yearly" | "all_time";
  platform?: "all" | "web" | "mobile";
  page?: number;
  limit?: number;
};

export class GameResultService {
  static async saveGameResult(
    resultData: Omit<GameResult, "id" | "createdAt">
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
      .find(query)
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
        { $group: { _id: "$songId", bestScore: { $first: "$$ROOT" } } },
        { $replaceRoot: { newRoot: "$bestScore" } },
        { $sort: { score: -1 } },
        { $limit: 10 },
      ])
      .toArray();

    return results;
  }

  static async getLeaderboard(filters: LeaderboardFilters = {}) {
    const {
      period = "all_time",
      platform = "all",
      page = 1,
      limit = 10,
    } = filters;

    const gameResultsCollection = await getGameResultsCollection();
    const usersCollection = await getUsersCollection();

    const dateFilter = this.getDateRange(period);

    const platformFilter =
      platform !== "all" ? { "deviceInfo.isMobile": platform === "mobile" } : {};

    const pipeline: Document[] = [
      { $match: { ...dateFilter, ...platformFilter } },
      {
        $group: {
          _id: "$userId",
          score: { $sum: "$score" },
          totalGames: { $sum: 1 },
          avgAccuracy: { $avg: "$accuracy" },
          lastPlayed: { $max: "$playedAt" },
        },
      },
      { $sort: { score: -1 } },
      { $skip: (page - 1) * limit },
      { $limit: limit },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: 'email',
          as: 'user',
        },
      },
      {
        $unwind: { path: "$user", preserveNullAndEmptyArrays: true },
      },
      {
        $project: {
          score: 1,
          totalGames: 1,
          accuracy: "$avgAccuracy",
          lastPlayed: 1,
          userId: "$user.id",
          user: {
            id: "$user.id",
            name: "$user.name",
            image: "$user.image",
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
      filters.platform && filters.platform !== "all"
        ? { "deviceInfo.isMobile": filters.platform === "mobile" }
        : {};

    const query: any = { songId, ...dateFilter, ...platformFilter };

    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const skip = (page - 1) * limit;

    const results = await gameResultsCollection
      .aggregate<GameResult>([
        { $match: query },
        { $sort: { score: -1 } },
        { $group: { _id: "$userId", bestScore: { $first: "$$ROOT" } } },
        { $replaceRoot: { newRoot: "$bestScore" } },
        { $sort: { score: -1 } },
        { $skip: skip },
        { $limit: limit },
        {
          $lookup: {
            from: 'users',
            localField: 'userId',
            foreignField: 'email',
            as: 'user',
          },
        },
        { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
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
            deviceInfo: 1,
            createdAt: 1,
            userId: "$user.id",
            user: {
              id: "$user.id",
              name: "$user.name",
              image: "$user.image",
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

  static async getCommunityFeed(limit = 20, userId?: string): Promise<GameResultWithUser[]> {
    const gameResultsCollection = await getGameResultsCollection();
    const results = await gameResultsCollection
      .aggregate<GameResultWithUser>([
        { $sort: { playedAt: -1 } },
        { $limit: limit },
        {
          $lookup: {
            from: "users",
            localField: "userId",
            foreignField: "id",
            as: "user",
          },
        },
        { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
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
            deviceInfo: 1,
            createdAt: 1,
            userId: "$user.id",
            user: {
              id: "$user.id",
              name: "$user.name",
              image: "$user.image",
            },
          },
        },
      ])
      .toArray();

    // Get likes and comments data for all results
    const resultIds = results.map(result => result.id);
    
    if (resultIds.length > 0) {
      const [likesData, commentsData] = await Promise.all([
        CommunityInteractionService.getLikesForMultipleResults(resultIds, userId),
        CommunityInteractionService.getCommentsCountForMultipleResults(resultIds)
      ]);

      // Merge the data
      results.forEach(result => {
        const likeData = likesData[result.id] || { count: 0, isLiked: false };
        result.likes = likeData.count;
        result.isLiked = likeData.isLiked;
        result.comments = commentsData[result.id] || 0;
      });
    }

    return results;
  }

  static async getSongsStats() {
    const gameResultsCollection = await getGameResultsCollection();
    const stats = await gameResultsCollection
      .aggregate([
        {
          $group: {
            _id: "$songId",
            totalPlays: { $sum: 1 },
            avgScore: { $avg: "$score" },
            avgAccuracy: { $avg: "$accuracy" },
            sRanks: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $gte: ["$accuracy", 98] },
                      { $gte: ["$score", 90000] },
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

    const getRank = (score: number, accuracy: number): string => {
      if (accuracy === 100 && score > 100000) return "S+";
      if (accuracy > 98 && score > 90000) return "S";
      if (accuracy > 95 && score > 75000) return "A";
      if (accuracy > 90 && score > 50000) return "B";
      if (accuracy > 80 && score > 25000) return "C";
      if (accuracy > 70) return "D";
      return "E";
    };

    return {
      hasPlayed: true,
      bestScore: bestResult.score,
      bestAccuracy: bestResult.accuracy,
      bestRank: getRank(bestResult.score, bestResult.accuracy),
      totalPlays,
      lastPlayed,
    };
  }

  static getDateRange(period: LeaderboardFilters["period"]) {
    const now = new Date();
    switch (period) {
      case "daily":
        return { playedAt: { $gte: new Date(now.setDate(now.getDate() - 1)) } };
      case "weekly":
        return { playedAt: { $gte: new Date(now.setDate(now.getDate() - 7)) } };
      case "monthly":
        return {
          playedAt: { $gte: new Date(now.setMonth(now.getMonth() - 1)) },
        };
      case "yearly":
        return {
          playedAt: { $gte: new Date(now.setFullYear(now.getFullYear() - 1)) },
        };
      default:
        return {};
    }
  }
}
