import { UserStatsService } from '@/lib/services/user-stats-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params;
    const decodedUserId = decodeURIComponent(userId);
    const stats = await UserStatsService.getStats(decodedUserId);
    if (!stats) {
      return NextResponse.json(
        createErrorResponse('NOT_FOUND', 'Stats not found'),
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
