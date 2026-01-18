import {
  getAchievementsCollection,
  getGameResultsCollection,
  getUserAchievementsCollection,
  getUserPointsCollection,
  getUserStatsCollection,
} from '../database/collections';
import {
  Achievement,
  GameResult,
  UserAchievement,
  UserPoints,
  UserStats,
} from '../types/collections';
import { calculateRank, checkRankRequirement } from '../utils/game-utils';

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

  static async validateUserAchievements(userId: string): Promise<string[]> {
    const achievements = await this.getAllAchievements();
    const userAchievements = await this.getUserAchievements(userId);
    const userStats = await this.getUserStats(userId);
    const unlockedCount = [];

    // Filter achievements that depend on a specific game result (like score in a single game)
    // and can be validated through stats (like totalGamesPlayed)
    for (const achievement of achievements) {
      if (userAchievements.some(ua => ua.achievementId === achievement.id)) {
        continue;
      }

      // Some achievements can only be checked during a game (like accuracy in THIS game)
      // but others like total games, total play time, etc can be checked anytime.
      // We pass a dummy game result for conditions that require it but we are mostly interested in stats-based ones.
      const dummyGameResult: Partial<GameResult> = {
        score: userStats?.bestScore || 0,
        accuracy: userStats?.avgAccuracy || 0,
        maxCombo: userStats?.maxCombo || 0,
        userId,
        songId: '',
        playedAt: new Date(),
        id: '',
        songName: '',
        notes: { total: 0, perfect: 0, good: 0, miss: 0, ok: 0, early: 0 },
        difficulty: 'medium',
        duration: 0,
        createdAt: new Date(),
      };

      if (
        await this.checkAchievementCondition(
          userId,
          achievement,
          dummyGameResult as GameResult,
          userStats
        )
      ) {
        const unlocked = await this.unlockAchievement(userId, achievement.id);
        if (unlocked) {
          unlockedCount.push(achievement.id);
        }
      }
    }

    return unlockedCount;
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

      case 'perfect_songs': {
        const perfectSongs = await this.getPerfectSongsCount(userId);
        return perfectSongs >= requirements.value;
      }

      case 'rank_achievement': {
        const rank = calculateRank(gameResult.score, gameResult.accuracy);
        return checkRankRequirement(rank, requirements.value);
      }

      case 'consecutive_wins': {
        const consecutiveWins = await this.getConsecutiveWins(userId);
        return consecutiveWins >= requirements.value;
      }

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

      case 'song_rank': {
        const songRank = calculateRank(gameResult.score, gameResult.accuracy);
        return (
          checkRankRequirement(songRank, requirements.value) &&
          requirements.songId === gameResult.songId
        );
      }

      case 'music_mastery': {
        const { DailyChallengeService } = await import(
          './daily-challenge-service'
        );
        const mastery = await DailyChallengeService.getMusicMastery(
          userId,
          requirements.songId || ''
        );
        return mastery ? mastery.masteryLevel >= requirements.value : false;
      }

      case 'daily_goal': {
        const { DailyChallengeService: DCService } = await import(
          './daily-challenge-service'
        );
        const userChallenge = await DCService.getUserDailyChallenge(userId);
        return userChallenge ? userChallenge.isCompleted : false;
      }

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
