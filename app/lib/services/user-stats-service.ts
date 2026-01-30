import { getUserStatsCollection } from '../database/collections';
import { GameResult } from '../types/collections';

export const UserStatsService = {
  async getStats(userId: string) {
    const userStatsCollection = await getUserStatsCollection();
    const stats = await userStatsCollection.findOne({ userId });
    return stats;
  },

  async updateStats(userId: string, gameResult: GameResult) {
    const userStatsCollection = await getUserStatsCollection();
    const existingStats = await this.getStats(userId);

    if (existingStats) {
      const newTotalGamesPlayed = existingStats.totalGamesPlayed + 1;
      const newTotalAccuracy =
        existingStats.totalAccuracy + gameResult.accuracy;

      await userStatsCollection.updateOne(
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
              (gameResult.deviceInfo?.platform === 'mobile' ? 1 : 0),
            webGames:
              existingStats.webGames +
              (gameResult.deviceInfo?.platform === 'web' ? 1 : 0),
            updatedAt: new Date(),
          },
        }
      );
    } else {
      await userStatsCollection.insertOne({
        userId,
        totalGamesPlayed: 1,
        totalScore: gameResult.score,
        bestScore: gameResult.score,
        avgAccuracy: gameResult.accuracy,
        totalAccuracy: gameResult.accuracy,
        maxCombo: gameResult.maxCombo,
        mobileGames: gameResult.deviceInfo?.platform === 'mobile' ? 1 : 0,
        webGames: gameResult.deviceInfo?.platform === 'web' ? 1 : 0,
        favoriteDevice: gameResult.deviceInfo?.userAgent ?? 'unknown',
        createdAt: new Date(),
        updatedAt: new Date(),
        totalPlayTimeInSeconds: 0,
      });
    }
  },
};
