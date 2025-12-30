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
    const { userId } = await params;
    const results = await GameResultService.getUserBestScores(
      decodeURIComponent(userId)
    );

    return NextResponse.json(
      createSuccessResponse({ results, total: results.length })
    );
  } catch (error) {
    handleServiceError(error, 'Error fetching user best scores');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to fetch user best scores'),
      { status: 500 }
    );
  }
}
