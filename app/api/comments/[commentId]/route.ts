import { authOptions } from '@/lib/auth';
import { CommunityInteractionService } from '@/lib/services/community-interaction-service';
import { handleServiceError } from '@/lib/utils/error-handler';
import { getServerSession } from 'next-auth/next';
import { NextRequest, NextResponse } from 'next/server';
import { createErrorResponse } from '../../../lib/types/api-response';
import { withSecurity } from '@/lib/utils/api-utils';

export const PUT = withSecurity(
  async (
    request: NextRequest,
    { params }: { params: Promise<{ commentId: string }> }
  ) => {
    try {
      const session = await getServerSession(authOptions);
      if (!session?.user?.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }

      const { commentId } = await params;
      if (!commentId) {
        return NextResponse.json(
          { error: 'Comment ID is required' },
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

      const result = await CommunityInteractionService.updateComment(
        commentId,
        session.user.id,
        content
      );

      if (!result.success) {
        return NextResponse.json(
          { error: result.error || 'Failed to update comment' },
          { status: 400 }
        );
      }

      return NextResponse.json({ success: true });
    } catch (error) {
      handleServiceError(error, 'PUT /api/comments/[commentId]');
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  }
);

export const DELETE = withSecurity(
  async (
    _request: NextRequest,
    { params }: { params: Promise<{ commentId: string }> }
  ) => {
    try {
      const session = await getServerSession(authOptions);
      if (!session?.user?.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }

      const { commentId } = await params;
      if (!commentId) {
        return NextResponse.json(
          { error: 'Comment ID is required' },
          { status: 400 }
        );
      }

      const success = await CommunityInteractionService.deleteComment(
        commentId,
        session.user.id
      );

      if (!success) {
        return NextResponse.json(
          { error: 'Comment not found or unauthorized' },
          { status: 404 }
        );
      }

      return NextResponse.json({ success: true });
    } catch (error) {
      handleServiceError(error, 'DELETE /api/comments/[commentId]');
      return NextResponse.json(
        createErrorResponse('INTERNAL_ERROR', 'Failed to delete comment'),
        { status: 500 }
      );
    }
  }
);
