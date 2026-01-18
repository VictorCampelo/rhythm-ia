import {
  getGameResultsCollection,
  getMusicsCollection,
  getSeasonsCollection,
} from '../database/collections';
import { Music, Season } from '../types/collections';
import { getOwnedMusic, getSubscriptionStatus } from './store-service';
import { getUserPremiumFeatures } from './user-service';

export interface ExclusiveMusic {
  id: string;
  title: string;
  artist: string;
  duration: number;
  difficulty: 'easy' | 'medium' | 'hard';
  bpm: number;
  genre: string;
  isExclusive: boolean;
  requiredFeature: string;
  previewUrl?: string;
  coverArt?: string;
  price?: number;
  isOwned?: boolean;
  isPremium?: boolean;
}

const calculateRank = (score: number, accuracy: number): string => {
  if (accuracy === 100 && score > 100000) return 'S+';
  if (accuracy > 98 && score > 90000) return 'S';
  if (accuracy > 95 && score > 75000) return 'A';
  if (accuracy > 90 && score > 50000) return 'B';
  if (accuracy > 80 && score > 25000) return 'C';
  if (accuracy > 70) return 'D';
  return 'E';
};

export class MusicService {
  static async getAllMusic(
    limit?: string | null,
    period?: string | null,
    excludePremium?: boolean
  ): Promise<Music[]> {
    const musicsCollection = await getMusicsCollection();

    let query: any = {};
    let sort: any = { title: 1 };

    if (period === 'weekly') {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      query = { createdAt: { $gte: oneWeekAgo } };
      sort = { createdAt: -1 };
    }

    if (excludePremium) {
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { isPremium: { $exists: false } },
          { isPremium: false },
          { isPremium: null },
        ],
      });
      query.$and.push({
        $or: [
          { isExclusive: { $exists: false } },
          { isExclusive: false },
          { isExclusive: null },
        ],
      });
    }

    let cursor = musicsCollection.find(query).sort(sort);

    if (limit) {
      cursor = cursor.limit(parseInt(limit));
    }

    const musics = await cursor.toArray();

    return musics.map(music => ({
      ...music,
      _id: music._id?.toString(),
    }));
  }

  static async getAllMusicWithUserStats(
    userId: string,
    limit?: string | null,
    period?: string | null
  ): Promise<(Music & { userStats?: any })[]> {
    const musicsCollection = await getMusicsCollection();
    const gameResultsCollection = await getGameResultsCollection();

    let query: any = {};
    let sort: any = { title: 1 };

    if (period === 'weekly') {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      query = { createdAt: { $gte: oneWeekAgo } };
      sort = { createdAt: -1 };
    }

    let cursor = musicsCollection.find(query).sort(sort);

    if (limit) {
      cursor = cursor.limit(parseInt(limit));
    }

    const musics = await cursor.toArray();

    const musicsWithStats = await Promise.all(
      musics.map(async music =>
        this.enrichMusicWithStats(music, userId, gameResultsCollection)
      )
    );

    return musicsWithStats;
  }

  static async getMusicBySeason(seasonId: string): Promise<Music[]> {
    const musicsCollection = await getMusicsCollection();
    const musics = await musicsCollection
      .find({ seasonId })
      .sort({ title: 1 })
      .toArray();

    return musics.map(music => ({
      ...music,
      _id: music._id?.toString(),
    }));
  }

  static async getMusicWithSeasons(
    excludePremium?: boolean
  ): Promise<(Music & { season?: Season })[]> {
    const musicsCollection = await getMusicsCollection();
    const seasonsCollection = await getSeasonsCollection();

    const query: any = {};

    if (excludePremium) {
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { isPremium: { $exists: false } },
          { isPremium: false },
          { isPremium: null },
        ],
      });
      query.$and.push({
        $or: [
          { isExclusive: { $exists: false } },
          { isExclusive: false },
          { isExclusive: null },
        ],
      });
    }

    const musics = await musicsCollection
      .find(query)
      .sort({ title: 1 })
      .toArray();
    const seasons = await seasonsCollection.find({}).toArray();

    const seasonMap = new Map(seasons.map(season => [season.id, season]));

    return musics.map(music => ({
      ...music,
      _id: music._id?.toString(),
      season: music.seasonId ? seasonMap.get(music.seasonId) : undefined,
    }));
  }

  static async getMusicById(songId: string): Promise<Music | null> {
    const musicsCollection = await getMusicsCollection();
    const music = await musicsCollection.findOne({ songId });
    if (!music) return null;
    return {
      ...music,
      _id: music._id?.toString(),
    };
  }

  static async updateMusicSeason(
    songId: string,
    seasonId: string
  ): Promise<boolean> {
    const musicsCollection = await getMusicsCollection();
    const result = await musicsCollection.updateOne(
      { songId },
      { $set: { seasonId, updatedAt: new Date() } }
    );
    return result.modifiedCount > 0;
  }

  static async getAllMusicWithUserStatsAndSeasons(
    userId: string,
    limit?: string | null,
    period?: string | null
  ): Promise<(Music & { userStats?: any; season?: Season })[]> {
    const musicsCollection = await getMusicsCollection();
    const gameResultsCollection = await getGameResultsCollection();
    const seasonsCollection = await getSeasonsCollection();

    let query: any = {};
    let sort: any = { title: 1 };

    if (period === 'weekly') {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      query = { createdAt: { $gte: oneWeekAgo } };
      sort = { createdAt: -1 };
    }

    let cursor = musicsCollection.find(query).sort(sort);

    if (limit) {
      cursor = cursor.limit(parseInt(limit));
    }

    const musics = await cursor.toArray();
    const seasons = await seasonsCollection.find({}).toArray();
    const seasonMap = new Map(seasons.map(season => [season.id, season]));

    const musicsWithStats = await Promise.all(
      musics.map(async music => {
        const enriched = await this.enrichMusicWithStats(
          music,
          userId,
          gameResultsCollection
        );
        return {
          ...enriched,
          season: music.seasonId ? seasonMap.get(music.seasonId) : undefined,
        };
      })
    );

    return musicsWithStats;
  }

  static async getExclusiveMusic(userEmail: string): Promise<ExclusiveMusic[]> {
    try {
      const musicsCollection = await getMusicsCollection();
      const [premiumFeatures, subscriptionStatus, ownedMusic] =
        await Promise.all([
          getUserPremiumFeatures(userEmail),
          getSubscriptionStatus(userEmail),
          getOwnedMusic(userEmail),
        ]);

      const exclusiveMusic = await musicsCollection
        .find({
          $or: [{ isExclusive: true }, { isPremium: true }],
        })
        .toArray();

      return exclusiveMusic.map((music: any) => {
        const musicId = music._id.toString();
        const hasRequiredFeature =
          !music.requiredFeature ||
          premiumFeatures.includes(music.requiredFeature);
        const isOwnedIndividually = ownedMusic.includes(musicId);
        const hasSubscriptionAccess = subscriptionStatus.hasActiveSubscription;
        const isOwned =
          hasRequiredFeature || isOwnedIndividually || hasSubscriptionAccess;

        return {
          id: musicId,
          title: music.title,
          artist: music.artist,
          duration: music.duration,
          difficulty: music.difficulty,
          bpm: music.bpm,
          genre: music.genre,
          isExclusive: music.isExclusive,
          requiredFeature: music.requiredFeature,
          previewUrl: music.previewUrl,
          coverArt: music.coverArt,
          price: music.price || 150,
          isOwned,
          isPremium: music.isPremium,
        };
      });
    } catch (error) {
      console.error('Error fetching exclusive music:', error);
      return [];
    }
  }

  static async getAllMusicWithPremiumAccess(
    userEmail?: string,
    limit?: string | null,
    period?: string | null
  ): Promise<
    (Music & { userStats?: any; season?: Season; isAccessible?: boolean })[]
  > {
    let premiumFeatures: string[] = [];

    if (userEmail) {
      premiumFeatures = await getUserPremiumFeatures(userEmail);
    }

    const musicsCollection = await getMusicsCollection();
    const gameResultsCollection = await getGameResultsCollection();
    const seasonsCollection = await getSeasonsCollection();

    let query: any = {};
    let sort: any = { title: 1 };

    if (period === 'weekly') {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      query = { createdAt: { $gte: oneWeekAgo } };
      sort = { createdAt: -1 };
    }

    let cursor = musicsCollection.find(query).sort(sort);

    if (limit) {
      cursor = cursor.limit(parseInt(limit));
    }

    const musics = await cursor.toArray();
    const seasons = await seasonsCollection.find({}).toArray();
    const seasonMap = new Map(seasons.map(season => [season.id, season]));

    const musicsWithStats = await Promise.all(
      musics.map(async (music: any) => {
        let isAccessible = true;

        if (music.isPremium || music.isExclusive) {
          if (!userEmail) {
            isAccessible = false;
          } else {
            const hasRequiredFeature =
              !music.requiredFeature ||
              premiumFeatures.includes(music.requiredFeature);
            const hasDirectAccess = premiumFeatures.includes(
              `music_${music._id.toString()}`
            );
            isAccessible = hasRequiredFeature || hasDirectAccess;
          }
        }

        let enriched = {
          ...music,
          _id: music._id?.toString(),
          userStats: null,
          season: music.seasonId ? seasonMap.get(music.seasonId) : undefined,
          isAccessible,
        };

        if (userEmail && isAccessible) {
          enriched = await this.enrichMusicWithStats(
            music,
            userEmail,
            gameResultsCollection
          );
          return {
            ...enriched,
            season: music.seasonId ? seasonMap.get(music.seasonId) : undefined,
            isAccessible,
          };
        }

        return enriched;
      })
    );

    return musicsWithStats;
  }

  private static async enrichMusicWithStats(
    music: any,
    userId: string,
    gameResultsCollection: any
  ): Promise<any> {
    const userResults = await gameResultsCollection
      .find({ userId, songId: music.songId })
      .sort({ score: -1 })
      .toArray();

    let userStats = {
      hasPlayed: false,
      bestScore: 0,
      bestAccuracy: 0,
      bestRank: null as string | null,
      totalPlays: 0,
      lastPlayed: null as Date | null,
      difficultyStats: {
        easy: {
          hasPlayed: false,
          bestScore: 0,
          bestAccuracy: 0,
          bestRank: null as string | null,
          totalPlays: 0,
        },
        medium: {
          hasPlayed: false,
          bestScore: 0,
          bestAccuracy: 0,
          bestRank: null as string | null,
          totalPlays: 0,
        },
        hard: {
          hasPlayed: false,
          bestScore: 0,
          bestAccuracy: 0,
          bestRank: null as string | null,
          totalPlays: 0,
        },
      },
    };

    if (userResults.length > 0) {
      const bestResult = userResults[0];

      userResults.forEach((result: any) => {
        const difficulty = result.difficulty as 'easy' | 'medium' | 'hard';
        if (userStats.difficultyStats[difficulty]) {
          if (
            !userStats.difficultyStats[difficulty].hasPlayed ||
            result.score > userStats.difficultyStats[difficulty].bestScore
          ) {
            userStats.difficultyStats[difficulty] = {
              hasPlayed: true,
              bestScore: result.score,
              bestAccuracy: result.accuracy,
              bestRank: calculateRank(result.score, result.accuracy),
              totalPlays: userResults.filter(
                (r: any) => r.difficulty === difficulty
              ).length,
            };
          }
        }
      });

      userStats.hasPlayed = true;
      userStats.bestScore = bestResult.score;
      userStats.bestAccuracy = bestResult.accuracy;
      userStats.bestRank = calculateRank(bestResult.score, bestResult.accuracy);
      userStats.totalPlays = userResults.length;
      userStats.lastPlayed = userResults[userResults.length - 1].playedAt;
    }

    return {
      ...music,
      _id: music._id?.toString(),
      userStats,
    };
  }
}
