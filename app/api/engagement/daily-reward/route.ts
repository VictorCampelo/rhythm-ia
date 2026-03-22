import { authOptions } from '@/lib/auth';
import { EngagementService } from '@/lib/services/engagement-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { rateLimit } from '@/lib/utils/rate-limiter';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';
import { withSecurity } from '@/lib/utils/api-utils';

/**
 * GET /api/engagement/daily-reward
 * Checks if the user can claim a daily reward.
 */
export async function GET() {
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
export const POST = withSecurity(async (request: NextRequest) => {
  // Rate limit: 3 claims per minute per IP (should be once a day, but allow some retries)
  const rateLimitResponse = await rateLimit(request, 3, 60000);
  if (rateLimitResponse) return rateLimitResponse;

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
});
