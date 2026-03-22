import {
  getGameResultsCollection,
  getUserMusicsCollection,
} from '@/lib/database/collections';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { ApiContext, withAuth } from '@/lib/utils/api-utils';
import { handleServiceError } from '@/lib/utils/error-handler';
import { NextRequest, NextResponse } from 'next/server';

// Rank calculation constants
const RANK_THRESHOLDS = {
  'S+': { accuracy: 100, score: 100000 },
  S: { accuracy: 98, score: 90000 },
  A: { accuracy: 95, score: 75000 },
  B: { accuracy: 90, score: 50000 },
  C: { accuracy: 80, score: 25000 },
  D: { accuracy: 70, score: 0 },
} as const;

// Calculate rank based on score and accuracy
function calculateRank(score: number, accuracy: number): string {
  if (
    accuracy >= RANK_THRESHOLDS['S+'].accuracy &&
    score >= RANK_THRESHOLDS['S+'].score
  )
    return 'S+';
  if (
    accuracy >= RANK_THRESHOLDS['S'].accuracy &&
    score >= RANK_THRESHOLDS['S'].score
  )
    return 'S';
  if (
    accuracy >= RANK_THRESHOLDS['A'].accuracy &&
    score >= RANK_THRESHOLDS['A'].score
  )
    return 'A';
  if (
    accuracy >= RANK_THRESHOLDS['B'].accuracy &&
    score >= RANK_THRESHOLDS['B'].score
  )
    return 'B';
  if (
    accuracy >= RANK_THRESHOLDS['C'].accuracy &&
    score >= RANK_THRESHOLDS['C'].score
  )
    return 'C';
  if (accuracy >= RANK_THRESHOLDS['D'].accuracy) return 'D';
  return 'E';
}

export const GET = withAuth(
  async (request: NextRequest, { user }: ApiContext) => {
    try {
      const userMusics = await getUserMusicsCollection();
      const { searchParams } = new URL(request.url);

      const status = searchParams.get('status');
      const isPublic = searchParams.get('isPublic');
      const tag = searchParams.get('tag');
      // Sanitize search to prevent ReDoS: escape all regex special characters
      const rawSearch = searchParams.get('search')?.trim();
      const search = rawSearch
        ? rawSearch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').slice(0, 100)
        : undefined;
      const genre = searchParams.get('genre');
      const page = Number.parseInt(searchParams.get('page') || '1');
      const limit = Number.parseInt(searchParams.get('limit') || '12');
      const skip = (page - 1) * limit;

      const query: any = {
        userId: user.id,
      };

      if (status && status !== 'all') {
        query.status = status;
      }

      if (isPublic && isPublic !== 'all') {
        query.isPublic = isPublic === 'true';
      }

      if (tag) {
        query.tags = { $in: [tag] };
      }

      if (genre && genre !== 'all') {
        query.genre = genre;
      }

      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { artist: { $regex: search, $options: 'i' } },
        ];
      }

      const baseQuery = { userId: user.id };
      const [musics, total, genres] = await Promise.all([
        userMusics
          .find(query)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .toArray(),
        userMusics.countDocuments(query),
        userMusics.distinct('genre', baseQuery),
      ]);

      // Get game statistics for each music
      const gameResultsCollection = await getGameResultsCollection();
      const songIds = musics.map(music => music.songId);

      const gameStatsPromises = songIds.map(async (songId: string) => {
        const results = await gameResultsCollection
          .find({ userId: user.id, songId })
          .toArray();

        if (results.length === 0) {
          return {
            songId,
            precision: 0,
            bestScore: 0,
            rank: '-',
          };
        }

        // Calculate average accuracy - accuracy is already a percentage, don't multiply by 100
        const totalAccuracy = results.reduce(
          (sum: number, result: any) => sum + result.accuracy,
          0
        );
        const precision = Math.round(totalAccuracy / results.length);

        // Find best score
        const bestScore = Math.max(
          ...results.map((result: any) => result.score)
        );

        // Use the most recent result for rank calculation (sort by createdAt descending)
        const sortedResults = results.sort(
          (a: any, b: any) =>
            new Date(b.createdAt || b.date).getTime() -
            new Date(a.createdAt || a.date).getTime()
        );
        const latestResult = sortedResults[0];
        const latestScore = latestResult?.score || bestScore;

        // Calculate rank using the proper algorithm (score + accuracy)
        const rank = latestResult
          ? calculateRank(latestScore, latestResult.accuracy)
          : '-';

        return {
          songId,
          precision,
          bestScore,
          rank,
        };
      });

      const gameStats = await Promise.all(gameStatsPromises);
      const gameStatsMap = new Map(gameStats.map(stat => [stat.songId, stat]));

      const genresSorted = (genres as string[]).filter(Boolean).sort();

      return NextResponse.json(
        createSuccessResponse({
          musics: musics.map((music: any) => {
            // Calculate rarity based on difficulty
            const difficultyNum =
              typeof music.difficulty === 'string'
                ? parseInt(music.difficulty) || 1
                : music.difficulty || 1;

            let rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
            if (difficultyNum <= 2) rarity = 'common';
            else if (difficultyNum <= 4) rarity = 'uncommon';
            else if (difficultyNum <= 6) rarity = 'rare';
            else if (difficultyNum <= 8) rarity = 'epic';
            else rarity = 'legendary';

            // Calculate point price based on rarity
            const pointPrices = {
              common: 10,
              uncommon: 20,
              rare: 50,
              epic: 100,
              legendary: 200,
            };

            // Get game statistics for this song
            const songId = music.musicId || music.songId;
            const stats = gameStatsMap.get(songId) || {
              precision: 0,
              bestScore: 0,
              rank: '-',
            };

            return {
              songId: music.musicId || music.songId,
              title: music.title,
              artist: music.artist,
              genre: music.genre,
              difficulty: difficultyNum,
              imageUrl:
                music.backgroundImageUrl ||
                music.imageUrl ||
                '/placeholder-logo.png',
              musicUrl: music.audioUrl || music.musicUrl || '',
              jsonUrl: music.jsonUrl || '',
              isPublic: music.isPublic || false,
              status: music.status || 'published',
              version: music.version || 1,
              tags: music.tags || [],
              createdAt: music.createdAt,
              updatedAt: music.updatedAt,
              rarity,
              pointPrice: pointPrices[rarity],
              // Game statistics
              precision: stats.precision,
              bestScore: stats.bestScore,
              rank: stats.rank,
            };
          }),
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
          genres: genresSorted,
        })
      );
    } catch (error) {
      handleServiceError(error, 'GET /api/users/me/collection');
      return NextResponse.json(
        createErrorResponse('INTERNAL_ERROR', 'Failed to fetch collection'),
        { status: 500 }
      );
    }
  }
);
