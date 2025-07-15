import { getMusicsCollection, getGameResultsCollection } from '../database/collections';
import { Music } from '../types/collections';

export class MusicService {
  static async getAllMusic(limit?: string | null, period?: string | null): Promise<Music[]> {
    const musicsCollection = await getMusicsCollection();

        let query: any = {};
    let sort: any = { title: 1 };

    if (period === "weekly") {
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

    return musics.map(music => ({
      ...music,
      _id: music._id?.toString()
    }));
  }

  static async getAllMusicWithUserStats(userId: string, limit?: string | null, period?: string | null): Promise<(Music & { userStats?: any })[]> {
    const musicsCollection = await getMusicsCollection();
    const gameResultsCollection = await getGameResultsCollection();

        let query: any = {};
    let sort: any = { title: 1 };

    if (period === "weekly") {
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

    const getRank = (score: number, accuracy: number): string => {
      if (accuracy === 100 && score > 100000) return "S+";
      if (accuracy > 98 && score > 90000) return "S";
      if (accuracy > 95 && score > 75000) return "A";
      if (accuracy > 90 && score > 50000) return "B";
      if (accuracy > 80 && score > 25000) return "C";
      if (accuracy > 70) return "D";
      return "E";
    };

    const musicsWithStats = await Promise.all(
      musics.map(async (music) => {
        const userResults = await gameResultsCollection
          .find({ userId, songId: music.songId })
          .sort({ score: -1 })
          .toArray();

        let userStats = null;

        if (userResults.length > 0) {
          const bestResult = userResults[0];
          userStats = {
            hasPlayed: true,
            bestScore: bestResult.score,
            bestAccuracy: bestResult.accuracy,
            bestRank: getRank(bestResult.score, bestResult.accuracy),
            totalPlays: userResults.length,
            lastPlayed: userResults[userResults.length - 1].playedAt,
          };
        } else {
          userStats = {
            hasPlayed: false,
            bestScore: 0,
            bestAccuracy: 0,
            bestRank: null,
            totalPlays: 0,
            lastPlayed: null,
          };
        }

        return {
          ...music,
          _id: music._id?.toString(),
          userStats
        };
      })
    );

    return musicsWithStats;
  }

  static async getMusicById(songId: string): Promise<Music | null> {
    const musicsCollection = await getMusicsCollection();
    const music = await musicsCollection.findOne({ songId });
    if (!music) return null;
    return {
      ...music,
      _id: music._id?.toString()
    };
  }
}
