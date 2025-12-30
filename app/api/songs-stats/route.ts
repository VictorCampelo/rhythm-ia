import { GameResultService } from '@/lib/services/game-result-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const stats = await GameResultService.getSongsStats();
    return NextResponse.json(createSuccessResponse(stats));
  } catch (error) {
    handleServiceError(error, 'Error fetching songs stats');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Internal server error'),
      { status: 500 }
    );
  }
}
