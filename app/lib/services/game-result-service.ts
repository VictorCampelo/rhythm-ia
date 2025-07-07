import {
  getGameResultsCollection,
  getUsersCollection,
} from "../database/collections";
import { GameResult, User } from "../types/auth";
import { Collection, Document } from "mongodb";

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

  static async getLeaderboard(
    filters: LeaderboardFilters = {},
    songId?: string
  ) {
    const {
      period = "all_time",
      platform = "all",
      page = 1,
      limit = 10,
    } = filters;

    const gameResultsCollection = await getGameResultsCollection();

    const pipeline: Document[] = [];

    pipeline.push({ $match: { score: { $gt: 0 } } });

    if (period !== "all_time") {
      const now = new Date();
      let startDate;
      switch (period) {
        case "daily":
          startDate = new Date(now.setDate(now.getDate() - 1));
          break;
        case "weekly":
          startDate = new Date(now.setDate(now.getDate() - 7));
          break;
        case "monthly":
          startDate = new Date(now.setMonth(now.getMonth() - 1));
          break;
        case "yearly":
          startDate = new Date(now.setFullYear(now.getFullYear() - 1));
          break;
      }
      pipeline.push({ $match: { playedAt: { $gte: startDate } } });
    }

    if (platform !== "all") {
      pipeline.push({ $match: { "deviceInfo.platform": platform } });
    }

    if (songId) {
      pipeline.push({ $match: { songId } });
      pipeline.push(
        { $sort: { score: -1 } },
        {
          $group: {
            _id: "$userId",
            topScoreDoc: { $first: "$$ROOT" },
          },
        },
        { $replaceRoot: { newRoot: "$topScoreDoc" } },
        { $sort: { score: -1 } }
      );
    } else {
      pipeline.push(
        {
          $group: {
            _id: "$userId",
            score: { $sum: "$score" },
            totalGames: { $sum: 1 },
            avgAccuracy: { $avg: "$accuracy" },
            lastPlayed: { $max: "$playedAt" },
          },
        },
        { $sort: { score: -1 } }
      );
    }

    const countPipeline = [...pipeline, { $count: "total" }];
    const totalResult = await gameResultsCollection
      .aggregate(countPipeline)
      .toArray();
    const total = totalResult.length > 0 ? totalResult[0].total : 0;

    pipeline.push({ $skip: (page - 1) * limit }, { $limit: limit });

    const localField = songId ? "userId" : "_id";
    pipeline.push(
      {
        $lookup: {
          from: "users",
          localField: localField,
          foreignField: "email",
          as: "user",
        },
      },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } }
    );

    if (!songId) {
      pipeline.push({
        $project: {
          score: 1,
          totalGames: 1,
          accuracy: "$avgAccuracy",
          lastPlayed: 1,
          userId: "$_id",
          user: {
            name: { $ifNull: ["$user.name", "Convidado"] },
            image: "$user.image",
          },
        },
      });
    }

    const results = await gameResultsCollection.aggregate(pipeline).toArray();

    return {
      results,
      total,
      page,
      limit,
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

    const query = { songId, ...dateFilter, ...platformFilter };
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
      ])
      .toArray();

    return results;
  }

  static async getGameResultById(resultId: string): Promise<GameResult | null> {
    const gameResultsCollection = await getGameResultsCollection();
    const result = await gameResultsCollection.findOne({ id: resultId });
    return result;
  }

  static async getCommunityFeed(limit = 20): Promise<GameResult[]> {
    const gameResultsCollection = await getGameResultsCollection();
    const results = await gameResultsCollection
      .find()
      .sort({ playedAt: -1 })
      .limit(limit)
      .toArray();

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
