import {
  getAchievementsCollection,
  getUserAchievementsCollection,
  getUserPointsCollection,
  getGameResultsCollection,
  getUserStatsCollection,
} from '../database/collections';
import {
  Achievement,
  UserAchievement,
  UserPoints,
  GameResult,
  UserStats,
} from '../types/collections';

export class AchievementService {
  static async getAllAchievements(): Promise<Achievement[]> {
    const achievementsCollection = await getAchievementsCollection();
    return achievementsCollection
      .find({ isActive: true })
      .sort({ rarity: 1, pointsReward: 1 })
      .toArray();
  }

  static async getAchievementById(id: string): Promise<Achievement | null> {
    const achievementsCollection = await getAchievementsCollection();
    return achievementsCollection.findOne({ id });
  }

  static async getUserAchievements(userId: string): Promise<UserAchievement[]> {
    const userAchievementsCollection = await getUserAchievementsCollection();
    return userAchievementsCollection.find({ userId }).toArray();
  }

  static async getUserPoints(userId: string): Promise<UserPoints | null> {
    const userPointsCollection = await getUserPointsCollection();
    return userPointsCollection.findOne({ userId });
  }

  static async addPoints(
    userId: string,
    amount: number,
    reason: string,
    source:
      | 'achievement'
      | 'game_completion'
      | 'season_reward'
      | 'purchase'
      | 'bonus'
  ): Promise<void> {
    const userPointsCollection = await getUserPointsCollection();

    const existingPoints = await this.getUserPoints(userId);

    if (existingPoints) {
      await userPointsCollection.updateOne(
        { userId },
        {
          $inc: { totalPoints: amount },
          $push: {
            pointsHistory: {
              amount,
              reason,
              source,
              createdAt: new Date(),
            },
          },
          $set: { updatedAt: new Date() },
        }
      );
    } else {
      await userPointsCollection.insertOne({
        userId,
        totalPoints: amount,
        pointsHistory: [
          {
            amount,
            reason,
            source,
            createdAt: new Date(),
          },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
  }

  static async unlockAchievement(
    userId: string,
    achievementId: string
  ): Promise<boolean> {
    const userAchievementsCollection = await getUserAchievementsCollection();
    const achievement = await this.getAchievementById(achievementId);

    if (!achievement) return false;

    const existingUserAchievement = await userAchievementsCollection.findOne({
      userId,
      achievementId,
    });

    if (existingUserAchievement) return false;

    await userAchievementsCollection.insertOne({
      userId,
      achievementId,
      unlockedAt: new Date(),
      progress: achievement.requirements.value,
      isCompleted: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await this.addPoints(
      userId,
      achievement.pointsReward,
      `Achievement: ${achievement.name}`,
      'achievement'
    );

    return true;
  }

  static async checkAndUnlockAchievements(
    userId: string,
    gameResult: GameResult
  ): Promise<string[]> {
    const achievements = await this.getAllAchievements();
    const userAchievements = await this.getUserAchievements(userId);
    const userStats = await this.getUserStats(userId);
    const unlockedAchievements: string[] = [];

    for (const achievement of achievements) {
      if (userAchievements.some(ua => ua.achievementId === achievement.id)) {
        continue;
      }

      if (
        await this.checkAchievementCondition(
          userId,
          achievement,
          gameResult,
          userStats
        )
      ) {
        const unlocked = await this.unlockAchievement(userId, achievement.id);
        if (unlocked) {
          unlockedAchievements.push(achievement.id);
        }
      }
    }

    return unlockedAchievements;
  }

  private static async checkAchievementCondition(
    userId: string,
    achievement: Achievement,
    gameResult: GameResult,
    userStats: UserStats | null
  ): Promise<boolean> {
    const { requirements } = achievement;

    switch (requirements.type) {
      case 'score':
        return gameResult.score >= requirements.value;

      case 'accuracy':
        return gameResult.accuracy >= requirements.value;

      case 'combo':
        return gameResult.maxCombo >= requirements.value;

      case 'games_played':
        if (!userStats) return false;
        return userStats.totalGamesPlayed >= requirements.value;

      case 'play_time':
        if (!userStats) return false;
        return userStats.totalPlayTimeInSeconds >= requirements.value;

      case 'perfect_songs':
        const perfectSongs = await this.getPerfectSongsCount(userId);
        return perfectSongs >= requirements.value;

      case 'rank_achievement':
        const rank = this.calculateRank(gameResult.score, gameResult.accuracy);
        return this.checkRankRequirement(rank, requirements.value);

      case 'consecutive_wins':
        const consecutiveWins = await this.getConsecutiveWins(userId);
        return consecutiveWins >= requirements.value;

      case 'perfect_song':
        return (
          gameResult.accuracy === 100 &&
          requirements.songId === gameResult.songId
        );

      case 'song_combo':
        return (
          gameResult.maxCombo >= requirements.value &&
          requirements.songId === gameResult.songId
        );

      case 'song_accuracy':
        return (
          gameResult.accuracy >= requirements.value &&
          requirements.songId === gameResult.songId
        );

      case 'song_rank':
        const songRank = this.calculateRank(
          gameResult.score,
          gameResult.accuracy
        );
        return (
          this.checkRankRequirement(songRank, requirements.value) &&
          requirements.songId === gameResult.songId
        );

      case 'music_mastery':
        const { DailyChallengeService } = await import(
          './daily-challenge-service'
        );
        const mastery = await DailyChallengeService.getMusicMastery(
          userId,
          requirements.songId || ''
        );
        return mastery ? mastery.masteryLevel >= requirements.value : false;

      case 'daily_goal':
        const { DailyChallengeService: DCService } = await import(
          './daily-challenge-service'
        );
        const userChallenge = await DCService.getUserDailyChallenge(userId);
        return userChallenge ? userChallenge.isCompleted : false;

      case 'season_goal':
        if (!requirements.seasonId || !gameResult.seasonId) return false;
        return (
          requirements.seasonId === gameResult.seasonId &&
          gameResult.score >= requirements.value
        );

      default:
        return false;
    }
  }

  private static async getPerfectSongsCount(userId: string): Promise<number> {
    const gameResultsCollection = await getGameResultsCollection();
    const perfectResults = await gameResultsCollection.countDocuments({
      userId,
      accuracy: 100,
    });
    return perfectResults;
  }

  private static calculateRank(score: number, accuracy: number): string {
    if (accuracy === 100 && score > 100000) return 'S+';
    if (accuracy > 98 && score > 90000) return 'S';
    if (accuracy > 95 && score > 75000) return 'A';
    if (accuracy > 90 && score > 50000) return 'B';
    if (accuracy > 80 && score > 25000) return 'C';
    if (accuracy > 70) return 'D';
    return 'E';
  }

  private static checkRankRequirement(
    achievedRank: string,
    requiredRank: number
  ): boolean {
    const rankOrder = ['E', 'D', 'C', 'B', 'A', 'S', 'S+'];
    const achievedIndex = rankOrder.indexOf(achievedRank);
    return achievedIndex >= requiredRank;
  }

  private static async getConsecutiveWins(userId: string): Promise<number> {
    const gameResultsCollection = await getGameResultsCollection();
    const recentResults = await gameResultsCollection
      .find({ userId })
      .sort({ playedAt: -1 })
      .limit(10)
      .toArray();

    let consecutiveWins = 0;
    for (const result of recentResults) {
      if (result.accuracy >= 80) {
        consecutiveWins++;
      } else {
        break;
      }
    }
    return consecutiveWins;
  }

  private static async getUserStats(userId: string): Promise<UserStats | null> {
    const userStatsCollection = await getUserStatsCollection();
    return userStatsCollection.findOne({ userId });
  }
}
