import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { CommunityInteractionService } from '@/lib/services/community-interaction-service';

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
    console.error('Error toggling like:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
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
    console.error('Error getting likes:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
