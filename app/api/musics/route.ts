import { MusicService } from '@/lib/services/music-service';
import { createSuccessResponse } from '@/lib/types/api-response';
import { withOptionalAuth } from '@/lib/utils/api-utils';
import { handleServiceError } from '@/lib/utils/error-handler';
import { NextResponse } from 'next/server';

export const GET = withOptionalAuth(async (request, { user }) => {
  try {
    const { searchParams } = new URL(request.url);
    const includeUserStats = searchParams.get('includeUserStats') === 'true';
    const includeSeasons = searchParams.get('includeSeasons') === 'true';
    const excludePremium = searchParams.get('excludePremium') === 'true';
    const limit = searchParams.get('limit');
    const period = searchParams.get('period');

    let musics: any[] = [];

    if (includeUserStats && user?.id) {
      if (includeSeasons) {
        musics = await MusicService.getAllMusicWithUserStatsAndSeasons(
          user.id,
          limit,
          period
        );
      } else {
        musics = await MusicService.getAllMusicWithUserStats(
          user.id,
          limit,
          period
        );
      }
    } else {
      if (includeSeasons) {
        musics = await MusicService.getMusicWithSeasons(excludePremium);
      } else {
        musics = await MusicService.getAllMusic(limit, period, excludePremium);
      }

      if (includeUserStats) {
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
    }

    return NextResponse.json(createSuccessResponse(musics));
  } catch (error) {
    handleServiceError(error, 'GET /api/musics');
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
});
