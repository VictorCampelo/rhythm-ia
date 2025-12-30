import { GameResultService } from '@/lib/services/game-result-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ userId: string; songId: string }> }
) {
  try {
    const { userId, songId } = await params;

    const results = await GameResultService.getUserSongStats(
      decodeURIComponent(userId),
      decodeURIComponent(songId)
    );

    return NextResponse.json(createSuccessResponse(results));
  } catch (error) {
    handleServiceError(error, 'Error fetching user song stats');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to fetch user song stats'),
      { status: 500 }
    );
  }
}
