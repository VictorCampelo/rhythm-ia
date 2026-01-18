import { authOptions } from '@/lib/auth';
import { EngagementService } from '@/lib/services/engagement-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/engagement/daily-reward
 * Checks if the user can claim a daily reward.
 */
export async function GET(_request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Please sign in'),
        { status: 401 }
      );
    }

    const check = await EngagementService.checkDailyReward(session.user.email);
    return NextResponse.json(createSuccessResponse(check));
  } catch (error) {
    handleServiceError(error, 'GET /api/engagement/daily-reward');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to check daily reward'),
      { status: 500 }
    );
  }
}

/**
 * POST /api/engagement/daily-reward
 * Claims the daily reward.
 */
export async function POST(_request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Please sign in'),
        { status: 401 }
      );
    }

    const result = await EngagementService.claimDailyReward(session.user.email);

    if (!result.success) {
      return NextResponse.json(
        createErrorResponse(
          'ALREADY_CLAIMED',
          result.message || 'Already claimed today'
        ),
        { status: 400 }
      );
    }

    return NextResponse.json(createSuccessResponse(result));
  } catch (error) {
    handleServiceError(error, 'POST /api/engagement/daily-reward');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to claim daily reward'),
      { status: 500 }
    );
  }
}
