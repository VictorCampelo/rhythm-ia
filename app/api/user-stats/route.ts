import { authOptions } from '@/lib/auth';
import { UserStatsService } from '@/lib/services/user-stats-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { getServerSession } from 'next-auth/next';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Unauthorized'),
        { status: 401 }
      );
    }

    const stats = await UserStatsService.getStats(session.user.id);
    if (!stats) {
      return NextResponse.json(
        createErrorResponse('NOT_FOUND', 'No stats found for user'),
        { status: 404 }
      );
    }

    return NextResponse.json(createSuccessResponse(stats));
  } catch (error) {
    handleServiceError(error, 'Error fetching user stats');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to fetch user stats'),
      { status: 500 }
    );
  }
}
