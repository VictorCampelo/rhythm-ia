import { authOptions } from '@/lib/auth';
import { MusicService } from '@/lib/services/music-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { getServerSession } from 'next-auth/next';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const includeUserStats = searchParams.get('includeUserStats') === 'true';
    const includeSeasons = searchParams.get('includeSeasons') === 'true';
    const excludePremium = searchParams.get('excludePremium') === 'true';
    const limit = searchParams.get('limit');
    const period = searchParams.get('period');

    let musics: any[] = [];

    if (includeUserStats) {
      const session = await getServerSession(authOptions);
      const userId = session?.user?.id;

      if (userId) {
        if (includeSeasons) {
          musics = await MusicService.getAllMusicWithUserStatsAndSeasons(
            userId,
            limit,
            period
          );
        } else {
          musics = await MusicService.getAllMusicWithUserStats(
            userId,
            limit,
            period
          );
        }
      } else {
        if (includeSeasons) {
          musics = await MusicService.getMusicWithSeasons(excludePremium);
        } else {
          musics = await MusicService.getAllMusic(
            limit,
            period,
            excludePremium
          );
        }

        const mockUserStats = {
          hasPlayed: false,
          bestScore: 0,
          bestAccuracy: 0,
          bestRank: null,
          totalPlays: 0,
          lastPlayed: null,
          difficultyStats: {
            easy: {
              hasPlayed: false,
              bestScore: 0,
              bestAccuracy: 0,
              bestRank: null,
              totalPlays: 0,
            },
            medium: {
              hasPlayed: false,
              bestScore: 0,
              bestAccuracy: 0,
              bestRank: null,
              totalPlays: 0,
            },
            hard: {
              hasPlayed: false,
              bestScore: 0,
              bestAccuracy: 0,
              bestRank: null,
              totalPlays: 0,
            },
          },
        };

        musics = musics.map(music => ({
          ...music,
          userStats: mockUserStats,
        }));
      }
    } else if (includeSeasons) {
      musics = await MusicService.getMusicWithSeasons(excludePremium);
    } else {
      musics = await MusicService.getAllMusic(limit, period, excludePremium);
    }

    // Ensure musics is always an array
    if (!Array.isArray(musics)) {
      console.error('MusicService did not return an array:', musics);
      musics = [];
    }

    const response = createSuccessResponse(musics);
    return NextResponse.json(response);
  } catch (error) {
    console.error('Error in GET /api/musics:', error);
    handleServiceError(error, 'GET /api/musics');

    // Return a proper JSON response even on error
    const errorResponse = createErrorResponse(
      'INTERNAL_ERROR',
      'Failed to fetch music catalog'
    );
    return NextResponse.json(errorResponse, { status: 500 });
  }
}
