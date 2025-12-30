import { authOptions } from '@/lib/auth';
import { DailyChallengeService } from '@/lib/services/daily-challenge-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { getServerSession } from 'next-auth/next';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ songId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const { songId } = await params;

    if (session?.user?.id) {
      const userMastery = await DailyChallengeService.getMusicMastery(
        session.user.id,
        songId
      );
      const topMastery = await DailyChallengeService.getTopMusicMastery(
        songId,
        10
      );

      return NextResponse.json({
        userMastery,
        topMastery,
      });
    } else {
      const topMastery = await DailyChallengeService.getTopMusicMastery(
        songId,
        10
      );
      return NextResponse.json(
        createSuccessResponse({
          userMastery: null,
          topMastery,
        })
      );
    }
  } catch (error) {
    handleServiceError(error, 'GET /api/music-mastery/[songId]');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to fetch music mastery'),
      { status: 500 }
    );
  }
}
