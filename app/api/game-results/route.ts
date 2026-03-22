import { GAME_CONSTANTS, RANK_BONUS_POINTS } from '@/lib/constants/game';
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
  withSecurity,
} from '@/lib/utils/api-utils';
import { handleServiceError } from '@/lib/utils/error-handler';
import { calculateRank } from '@/lib/utils/game-utils';
import { isRateLimited, rateLimitResponse } from '@/lib/utils/rate-limiter';
import { NextRequest, NextResponse } from 'next/server';

export const POST = withSecurity(
  withAuthAndValidation(
    gameResultSchema,
    async (request: NextRequest, data, { user }: ApiContext) => {
      try {
        const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
        const ratelimit = isRateLimited(ip, 10, 60000); // 10 results per minute
        if (!ratelimit.success) {
          return rateLimitResponse(ratelimit.retryAfter);
        }

        let finalData = { ...data };

        // If clicks are provided, calculate result on the backend
        if (data.clicks && data.clicks.length > 0) {
          const { ScoringService } = await import(
            '@/lib/services/scoring-service'
          );
          try {
            const calculatedResult = await ScoringService.calculateResult({
              songId: data.songId,
              difficulty: data.difficulty,
              isMobile: !!data.isMobile,
              clicks: data.clicks,
              duration: data.duration,
              canvasWidth: data.canvasWidth,
              canvasHeight: data.canvasHeight,
            });

            // Override or populate with server-calculated values
            finalData = {
              ...finalData,
              score: calculatedResult.score,
              accuracy: calculatedResult.accuracy,
              maxCombo: calculatedResult.maxCombo,
              notes: calculatedResult.notes,
            };
          } catch (scoringError) {
            console.error('Error calculating result on backend:', scoringError);
            // If we can't calculate (e.g. chart not found), fallback to provided data if it exists
            if (data.score === undefined) {
              throw new Error(
                'Could not calculate score and no score provided'
              );
            }
          }
        }

        const savedResult = await GameResultService.saveGameResult({
          ...finalData,
          userId: user.id,
          playedAt: finalData.playedAt
            ? new Date(finalData.playedAt)
            : new Date(),
          // Ensure stats are present for database
          score: finalData.score || 0,
          accuracy: finalData.accuracy || 0,
          notes: finalData.notes || {
            total: 0,
            perfect: 0,
            good: 0,
            miss: 0,
            ok: 0,
            early: 0,
          },
          maxCombo: finalData.maxCombo || 0,
        } as any);

        // Process creator royalties if applicable
        const { EngagementService } = await import(
          '@/lib/services/engagement-service'
        );
        await EngagementService.processCreatorRoyalty(
          savedResult.songId,
          user.email
        );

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

        const rank = calculateRank(savedResult.score, savedResult.accuracy);
        const basePoints = Math.floor(
          savedResult.score / GAME_CONSTANTS.POINTS_PER_SCORE
        );
        const bonusPoints = (RANK_BONUS_POINTS as any)[rank] || 0;
        const totalAwarded = basePoints + bonusPoints;

        if (totalAwarded > 0) {
          await AchievementService.addPoints(
            user.id,
            totalAwarded,
            `Game completion (${rank})`,
            'game_completion'
          );
        }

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
  )
);

export const GET = withSecurity(
  withAuth(async (request: NextRequest, { user }: ApiContext) => {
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
  })
);
