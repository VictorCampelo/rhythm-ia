import { authOptions } from '@/lib/auth';
import { GameResultService } from '@/lib/services/game-result-service';
import { MusicService } from '@/lib/services/music-service';
import { SeasonService } from '@/lib/services/season-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { getServerSession } from 'next-auth/next';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ seasonId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;
    const { seasonId } = await params;

    const season = await SeasonService.getSeasonById(seasonId);
    if (!season) {
      return NextResponse.json(
        createErrorResponse('NOT_FOUND', 'Temporada não encontrada'),
        { status: 404 }
      );
    }

    const seasonMusics = (await MusicService.getMusicBySeason(seasonId)) || [];

    let userStats = null;
    if (userId) {
      const userResults = await GameResultService.getUserGameHistory(
        userId,
        1000,
        1
      );
      const seasonResults = userResults.results.filter(
        result => result.seasonId === seasonId
      );

      const completedSongs = new Set(
        seasonResults.map(result => result.songId)
      );
      const progress =
        seasonMusics.length > 0
          ? Math.round((completedSongs.size / seasonMusics.length) * 100)
          : 0;

      const totalScore = seasonResults.reduce(
        (sum, result) => sum + result.score,
        0
      );
      const avgAccuracy =
        seasonResults.length > 0
          ? seasonResults.reduce((sum, result) => sum + result.accuracy, 0) /
            seasonResults.length
          : 0;

      userStats = {
        completedSongs: completedSongs.size,
        totalSongs: seasonMusics.length,
        progress,
        totalScore,
        avgAccuracy,
        totalPlays: seasonResults.length,
        results: seasonResults,
      };
    }

    const seasonData = {
      ...season,
      musics: seasonMusics,
      userStats,
    };

    return NextResponse.json(createSuccessResponse(seasonData));
  } catch (error) {
    handleServiceError(error, 'Error fetching season stats');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Erro interno do servidor'),
      { status: 500 }
    );
  }
}
