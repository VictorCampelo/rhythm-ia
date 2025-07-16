import {
  getDailyChallengesCollection,
  getUserDailyChallengesCollection,
  getMusicMasteryCollection,
  getGameResultsCollection,
  getUserStatsCollection
} from '../database/collections'
import {
  DailyChallenge,
  UserDailyChallenge,
  MusicMastery,
  GameResult,
  UserStats
} from '../types/collections'

export class DailyChallengeService {
  static async getTodayChallenge(): Promise<DailyChallenge | null> {
    const dailyChallengesCollection = await getDailyChallengesCollection()
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    return dailyChallengesCollection.findOne({
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      },
      isActive: true
    })
  }

  static async getUserDailyChallenge(userId: string): Promise<UserDailyChallenge | null> {
    const userDailyChallengesCollection = await getUserDailyChallengesCollection()
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    return userDailyChallengesCollection.findOne({
      userId,
      createdAt: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    })
  }

  static async createUserDailyChallenge(userId: string, challenge: DailyChallenge): Promise<UserDailyChallenge> {
    const userDailyChallengesCollection = await getUserDailyChallengesCollection()

    const userChallenge: UserDailyChallenge = {
      userId,
      challengeId: challenge.id,
      progress: 0,
      isCompleted: false,
      createdAt: new Date(),
      updatedAt: new Date()
    }

    const result = await userDailyChallengesCollection.insertOne(userChallenge)
    return { ...userChallenge, _id: result.insertedId }
  }

    static async updateUserDailyChallengeProgress(userId: string, progress: number): Promise<boolean> {
    const userDailyChallengesCollection = await getUserDailyChallengesCollection()
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const userChallenge = await this.getUserDailyChallenge(userId)
    if (!userChallenge || !userChallenge.challenge) return false

    const target = userChallenge.challenge.target || 0
    const isCompleted = progress >= target

    await userDailyChallengesCollection.updateOne(
      { _id: userChallenge._id },
      {
        $set: {
          progress,
          isCompleted,
          completedAt: isCompleted ? new Date() : undefined,
          updatedAt: new Date()
        }
      }
    )

    return isCompleted
  }

  static async getMusicMastery(userId: string, songId: string): Promise<MusicMastery | null> {
    const musicMasteryCollection = await getMusicMasteryCollection()
    return musicMasteryCollection.findOne({ userId, songId })
  }

  static async updateMusicMastery(userId: string, gameResult: GameResult): Promise<void> {
    const musicMasteryCollection = await getMusicMasteryCollection()
    const existingMastery = await this.getMusicMastery(userId, gameResult.songId)

    const isPerfect = gameResult.accuracy === 100
    const masteryLevel = this.calculateMasteryLevel(gameResult.score, gameResult.accuracy, gameResult.maxCombo)

    if (existingMastery) {
      const newTotalPlays = existingMastery.totalPlays + 1
      const newTotalScore = existingMastery.totalScore + gameResult.score
      const newAverageAccuracy = (existingMastery.averageAccuracy * existingMastery.totalPlays + gameResult.accuracy) / newTotalPlays
      const newPerfectPlays = existingMastery.perfectPlays + (isPerfect ? 1 : 0)

      await musicMasteryCollection.updateOne(
        { _id: existingMastery._id },
        {
          $set: {
            totalPlays: newTotalPlays,
            bestScore: Math.max(existingMastery.bestScore, gameResult.score),
            bestAccuracy: Math.max(existingMastery.bestAccuracy, gameResult.accuracy),
            bestCombo: Math.max(existingMastery.bestCombo, gameResult.maxCombo),
            perfectPlays: newPerfectPlays,
            totalScore: newTotalScore,
            averageAccuracy: newAverageAccuracy,
            masteryLevel: Math.max(existingMastery.masteryLevel, masteryLevel),
            lastPlayed: new Date(),
            updatedAt: new Date()
          }
        }
      )
    } else {
      await musicMasteryCollection.insertOne({
        userId,
        songId: gameResult.songId,
        songName: gameResult.songName,
        totalPlays: 1,
        bestScore: gameResult.score,
        bestAccuracy: gameResult.accuracy,
        bestCombo: gameResult.maxCombo,
        perfectPlays: isPerfect ? 1 : 0,
        totalScore: gameResult.score,
        averageAccuracy: gameResult.accuracy,
        masteryLevel,
        lastPlayed: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      })
    }
  }

  private static calculateMasteryLevel(score: number, accuracy: number, combo: number): number {
    let level = 1

    if (score >= 50000) level++
    if (score >= 75000) level++
    if (score >= 100000) level++

    if (accuracy >= 90) level++
    if (accuracy >= 95) level++
    if (accuracy === 100) level++

    if (combo >= 50) level++
    if (combo >= 100) level++
    if (combo >= 200) level++

    return Math.min(level, 10)
  }

  static async checkDailyChallengeProgress(userId: string, gameResult: GameResult): Promise<number> {
    const userChallenge = await this.getUserDailyChallenge(userId)
    if (!userChallenge || !userChallenge.challenge) return 0

    const challenge = userChallenge.challenge
    let progress = userChallenge.progress

    switch (challenge.type) {
      case 'score':
        progress += gameResult.score
        break
      case 'accuracy':
        if (gameResult.accuracy >= challenge.target) {
          progress = challenge.target
        }
        break
      case 'combo':
        progress = Math.max(progress, gameResult.maxCombo)
        break
      case 'perfect_songs':
        if (gameResult.accuracy === 100) {
          progress++
        }
        break
      case 'play_time':
        progress += gameResult.duration
        break
      case 'rank_achievement':
        const rank = this.calculateRank(gameResult.score, gameResult.accuracy)
        if (this.checkRankRequirement(rank, challenge.target.toString())) {
          progress = challenge.target
        }
        break
    }

    await this.updateUserDailyChallengeProgress(userId, progress)
    return progress
  }

  private static calculateRank(score: number, accuracy: number): string {
    if (accuracy === 100 && score > 100000) return "S+"
    if (accuracy > 98 && score > 90000) return "S"
    if (accuracy > 95 && score > 75000) return "A"
    if (accuracy > 90 && score > 50000) return "B"
    if (accuracy > 80 && score > 25000) return "C"
    if (accuracy > 70) return "D"
    return "E"
  }

  private static checkRankRequirement(achievedRank: string, requiredRank: string): boolean {
    const rankOrder = ['E', 'D', 'C', 'B', 'A', 'S', 'S+']
    const achievedIndex = rankOrder.indexOf(achievedRank)
    const requiredIndex = parseInt(requiredRank)
    return achievedIndex >= requiredIndex
  }

  static async getUserMusicMastery(userId: string): Promise<MusicMastery[]> {
    const musicMasteryCollection = await getMusicMasteryCollection()
    return musicMasteryCollection.find({ userId }).sort({ masteryLevel: -1, lastPlayed: -1 }).toArray()
  }

  static async getTopMusicMastery(songId: string, limit: number = 10): Promise<MusicMastery[]> {
    const musicMasteryCollection = await getMusicMasteryCollection()
    return musicMasteryCollection.find({ songId }).sort({ masteryLevel: -1, bestScore: -1 }).limit(limit).toArray()
  }
}
