import { authOptions } from '@/lib/auth';
import { DailyChallengeService } from '@/lib/services/daily-challenge-service';
import { createErrorResponse } from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { getServerSession } from 'next-auth/next';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const todayChallenge = await DailyChallengeService.getTodayChallenge();
    let userChallenge = await DailyChallengeService.getUserDailyChallenge(
      session.user.id
    );

    if (todayChallenge && !userChallenge) {
      userChallenge = await DailyChallengeService.createUserDailyChallenge(
        session.user.id,
        todayChallenge
      );
    }

    // Populate the challenge data in the user challenge
    if (userChallenge && todayChallenge) {
      userChallenge.challenge = todayChallenge;
    }

    return NextResponse.json({
      todayChallenge,
      userChallenge,
    });
  } catch (error) {
    handleServiceError(error, 'GET /api/daily-challenges');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to fetch daily challenges'),
      { status: 500 }
    );
  }
}
