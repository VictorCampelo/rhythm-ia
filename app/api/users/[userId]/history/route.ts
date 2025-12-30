import { GameResultService } from '@/lib/services/game-result-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');
    const page = parseInt(searchParams.get('page') || '1');

    const { userId } = await params;
    const paginatedResults = await GameResultService.getUserGameHistory(
      userId,
      limit,
      page
    );

    return NextResponse.json(createSuccessResponse(paginatedResults));
  } catch (error) {
    handleServiceError(error, 'Error fetching user game history');
    return NextResponse.json(
      createErrorResponse(
        'INTERNAL_ERROR',
        'Failed to fetch user game history'
      ),
      { status: 500 }
    );
  }
}
