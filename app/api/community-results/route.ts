import { authOptions } from '@/lib/auth';
import { GameResultService } from '@/lib/services/game-result-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { getServerSession } from 'next-auth/next';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '20');
    const page = parseInt(searchParams.get('page') || '1');
    const skip = (page - 1) * limit;

    const results = await GameResultService.getCommunityFeed(
      limit,
      session?.user?.id,
      skip
    );

    return NextResponse.json(createSuccessResponse(results));
  } catch (error) {
    handleServiceError(error, 'GET /api/community-results');
    return NextResponse.json(
      createErrorResponse(
        'INTERNAL_ERROR',
        'Failed to fetch community results'
      ),
      { status: 500 }
    );
  }
}
