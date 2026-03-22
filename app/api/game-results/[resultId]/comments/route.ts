import { authOptions } from '@/lib/auth';
import { CommunityInteractionService } from '@/lib/services/community-interaction-service';
import {
  createErrorResponse,
  createPaginationMeta,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { isRateLimited, rateLimitResponse } from '@/lib/utils/rate-limiter';
import { getServerSession } from 'next-auth/next';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ resultId: string }> }
) {
  try {
    const { resultId } = await params;
    if (!resultId) {
      return NextResponse.json(
        { error: 'Result ID is required' },
        { status: 400 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    const result = await CommunityInteractionService.getCommentsForResult(
      resultId,
      limit,
      page
    );

    return NextResponse.json(
      createSuccessResponse(result, {
        pagination: createPaginationMeta(page, limit, result.total),
      })
    );
  } catch (error) {
    handleServiceError(error, 'GET /api/game-results/[resultId]/comments');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to fetch comments'),
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ resultId: string }> }
) {
  try {
    const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
    const ratelimit = isRateLimited(ip, 5, 60000); // 5 comments per minute
    if (!ratelimit.success) {
      return rateLimitResponse(ratelimit.retryAfter);
    }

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

    const body = await request.json();
    const { content } = body;

    if (!content || typeof content !== 'string') {
      return NextResponse.json(
        { error: 'Comment content is required' },
        { status: 400 }
      );
    }

    if (content.trim().length < 1) {
      return NextResponse.json(
        { error: 'Comment cannot be empty' },
        { status: 400 }
      );
    }

    if (content.length > 500) {
      return NextResponse.json(
        { error: 'Comment is too long (max 500 characters)' },
        { status: 400 }
      );
    }

    const result = await CommunityInteractionService.addComment(
      resultId,
      session.user.id,
      content
    );

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json(result.comment, { status: 201 });
  } catch (error) {
    handleServiceError(error, 'POST /api/game-results/[resultId]/comments');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to add comment'),
      { status: 500 }
    );
  }
}
