import { getUserStatsCollection } from "@/app/lib/database/collections";
import { UserStats } from "@/app/lib/types/auth";
import { GameResult } from "@/app/lib/types/auth";

export class UserStatsService {
  static async getUserStats(userId: string): Promise<UserStats | null> {
    const statsCollection = await getUserStatsCollection();
    const stats = await statsCollection.findOne({ userId });
    return stats as UserStats | null;
  }

  static async updateStats(userId: string, gameResult: GameResult) {
    const statsCollection = await getUserStatsCollection();
    const existingStats = await this.getUserStats(userId);

    if (existingStats) {
      const newTotalGamesPlayed = existingStats.totalGamesPlayed + 1;
      const newTotalAccuracy =
        existingStats.totalAccuracy + gameResult.accuracy;

      await statsCollection.updateOne(
        { userId },
        {
          $set: {
            totalGamesPlayed: newTotalGamesPlayed,
            totalScore: existingStats.totalScore + gameResult.score,
            bestScore: Math.max(existingStats.bestScore, gameResult.score),
            avgAccuracy: newTotalAccuracy / newTotalGamesPlayed,
            totalAccuracy: newTotalAccuracy,
            maxCombo: Math.max(existingStats.maxCombo, gameResult.maxCombo),
            mobileGames:
              existingStats.mobileGames +
              (gameResult.deviceInfo.platform === "mobile" ? 1 : 0),
            webGames:
              existingStats.webGames + (gameResult.deviceInfo.platform === "web" ? 1 : 0),
            updatedAt: new Date(),
          },
        }
      );
    } else {
      await statsCollection.insertOne({
        userId,
        totalGamesPlayed: 1,
        totalScore: gameResult.score,
        bestScore: gameResult.score,
        avgAccuracy: gameResult.accuracy,
        totalAccuracy: gameResult.accuracy,
        maxCombo: gameResult.maxCombo,
        mobileGames: gameResult.deviceInfo.platform === "mobile" ? 1 : 0,
        webGames: gameResult.deviceInfo.platform === "web" ? 1 : 0,
        favoriteDevice: gameResult.deviceInfo.userAgent,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
  }
}
