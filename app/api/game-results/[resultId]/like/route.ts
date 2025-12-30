import { authOptions } from '@/lib/auth';
import { CommunityInteractionService } from '@/lib/services/community-interaction-service';
import { createErrorResponse } from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { getServerSession } from 'next-auth/next';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ resultId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { resultId } = await params;
    if (!resultId) {
      return NextResponse.json(
        { error: 'Result ID is required' },
        { status: 400 }
      );
    }

    const result = await CommunityInteractionService.toggleLike(
      resultId,
      session.user.id
    );

    return NextResponse.json(result);
  } catch (error) {
    handleServiceError(error, 'POST /api/game-results/[resultId]/like');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to toggle like'),
      { status: 500 }
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ resultId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const { resultId } = await params;

    if (!resultId) {
      return NextResponse.json(
        { error: 'Result ID is required' },
        { status: 400 }
      );
    }

    const [totalLikes, isLiked] = await Promise.all([
      CommunityInteractionService.getLikesForResult(resultId),
      session?.user?.id
        ? CommunityInteractionService.isResultLikedByUser(
            resultId,
            session.user.id
          )
        : Promise.resolve(false),
    ]);

    return NextResponse.json({
      totalLikes,
      isLiked,
    });
  } catch (error) {
    handleServiceError(error, 'GET /api/game-results/[resultId]/like');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to get likes'),
      { status: 500 }
    );
  }
}
