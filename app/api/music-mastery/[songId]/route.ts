import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { DailyChallengeService } from '@/lib/services/daily-challenge-service';
import { authOptions } from '@/lib/auth';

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
      return NextResponse.json({
        userMastery: null,
        topMastery,
      });
    }
  } catch (error) {
    console.error('Error fetching music mastery:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
