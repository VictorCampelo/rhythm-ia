import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { DailyChallengeService } from '@/lib/services/daily-challenge-service';
import { authOptions } from '@/lib/auth';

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
    console.error('Error fetching daily challenges:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
