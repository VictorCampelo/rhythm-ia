import { GAME_CONSTANTS } from '@/lib/constants/game';
import { gameResultSchema } from '@/lib/schemas/game';
import { AchievementService } from '@/lib/services/achievement-service';
import { GameResultService } from '@/lib/services/game-result-service';
import { UserStatsService } from '@/lib/services/user-stats-service';
import {
  createErrorResponse,
  createPaginationMeta,
  createSuccessResponse,
} from '@/lib/types/api-response';
import {
  ApiContext,
  withAuth,
  withAuthAndValidation,
} from '@/lib/utils/api-utils';
import { handleServiceError } from '@/lib/utils/error-handler';
import { NextRequest, NextResponse } from 'next/server';

export const POST = withAuthAndValidation(
  gameResultSchema,
  async (_request: NextRequest, data, { user }: ApiContext) => {
    try {
      const savedResult = await GameResultService.saveGameResult({
        userId: user.id,
        ...data,
      });

      await UserStatsService.updateStats(user.id, savedResult);

      const { DailyChallengeService } = await import(
        '@/lib/services/daily-challenge-service'
      );
      await DailyChallengeService.updateMusicMastery(user.id, savedResult);

      const dailyChallengeProgress =
        await DailyChallengeService.checkDailyChallengeProgress(
          user.id,
          savedResult
        );

      const unlockedAchievements =
        await AchievementService.checkAndUnlockAchievements(
          user.id,
          savedResult
        );

      await AchievementService.addPoints(
        user.id,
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
);

export const GET = withAuth(
  async (request: NextRequest, { user }: ApiContext) => {
    try {
      const { searchParams } = new URL(request.url);
      const type = searchParams.get('type') || 'history';
      const limit = Number.parseInt(
        searchParams.get('limit') || String(GAME_CONSTANTS.DEFAULT_PAGE_SIZE)
      );
      const page = Number.parseInt(searchParams.get('page') || '1');

      if (type === 'best') {
        const results = await GameResultService.getUserBestScores(user.id);
        return NextResponse.json(
          createSuccessResponse({ results, total: results.length })
        );
      } else {
        const paginatedResults = await GameResultService.getUserGameHistory(
          user.id,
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
);
