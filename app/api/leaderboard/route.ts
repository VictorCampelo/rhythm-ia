import { NextRequest, NextResponse } from 'next/server';
import {
  GameResultService,
  LeaderboardFilters,
} from '@/lib/services/game-result-service';
import {
  createSuccessResponse,
  createErrorResponse,
  createPaginationMeta,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { GAME_CONSTANTS } from '@/lib/constants/game';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const filters: LeaderboardFilters = {
      period:
        (searchParams.get('period') as LeaderboardFilters['period']) ||
        'all_time',
      platform:
        (searchParams.get('platform') as LeaderboardFilters['platform']) ||
        'all',
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(
        searchParams.get('limit') ||
          String(GAME_CONSTANTS.LEADERBOARD_DEFAULT_LIMIT)
      ),
    };

    const { leaderboard, totalPages } =
      await GameResultService.getLeaderboard(filters);

    const page = filters.page || 1;
    const limit = filters.limit || GAME_CONSTANTS.LEADERBOARD_DEFAULT_LIMIT;
    const total = totalPages * limit;

    const paginationMeta = createPaginationMeta(page, limit, total);

    return NextResponse.json(
      createSuccessResponse(leaderboard, { pagination: paginationMeta })
    );
  } catch (error) {
    handleServiceError(error, 'GET /api/leaderboard');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to fetch leaderboard'),
      { status: 500 }
    );
  }
}
