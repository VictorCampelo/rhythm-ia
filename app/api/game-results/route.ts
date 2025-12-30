import { authOptions } from '@/lib/auth';
import { GAME_CONSTANTS } from '@/lib/constants/game';
import { AchievementService } from '@/lib/services/achievement-service';
import { GameResultService } from '@/lib/services/game-result-service';
import { UserStatsService } from '@/lib/services/user-stats-service';
import {
  createErrorResponse,
  createPaginationMeta,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { GameResult } from '@/lib/types/collections';
import { handleServiceError } from '@/lib/utils/error-handler';
import { getServerSession } from 'next-auth/next';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Authentication required'),
        { status: 401 }
      );
    }

    const gameData: Omit<GameResult, 'id' | 'userId' | 'createdAt'> =
      await request.json();

    const savedResult = await GameResultService.saveGameResult({
      userId: session.user.id,
      ...gameData,
    });

    await UserStatsService.updateStats(session.user.id, savedResult);

    const { DailyChallengeService } = await import(
      '@/lib/services/daily-challenge-service'
    );
    await DailyChallengeService.updateMusicMastery(
      session.user.id,
      savedResult
    );

    const dailyChallengeProgress =
      await DailyChallengeService.checkDailyChallengeProgress(
        session.user.id,
        savedResult
      );

    const unlockedAchievements =
      await AchievementService.checkAndUnlockAchievements(
        session.user.id,
        savedResult
      );

    await AchievementService.addPoints(
      session.user.id,
      Math.floor(savedResult.score / GAME_CONSTANTS.POINTS_PER_SCORE),
      'Game completion',
      'game_completion'
    );

    return NextResponse.json(
      createSuccessResponse({
        ...savedResult,
        unlockedAchievements,
        dailyChallengeProgress,
      })
    );
  } catch (error) {
    handleServiceError(error, 'POST /api/game-results');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to save game result'),
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Authentication required'),
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'history';
    const limit = parseInt(
      searchParams.get('limit') || String(GAME_CONSTANTS.DEFAULT_PAGE_SIZE)
    );
    const page = parseInt(searchParams.get('page') || '1');

    if (type === 'best') {
      const results = await GameResultService.getUserBestScores(
        session.user.id
      );
      return NextResponse.json(
        createSuccessResponse({ results, total: results.length })
      );
    } else {
      const paginatedResults = await GameResultService.getUserGameHistory(
        session.user.id,
        limit,
        page
      );
      const paginationMeta = createPaginationMeta(
        page,
        limit,
        paginatedResults.total
      );
      return NextResponse.json(
        createSuccessResponse(paginatedResults.results, {
          pagination: paginationMeta,
        })
      );
    }
  } catch (error) {
    handleServiceError(error, 'GET /api/game-results');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to fetch game results'),
      { status: 500 }
    );
  }
}
