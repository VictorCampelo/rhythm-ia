import { authOptions } from '@/lib/auth';
import { AchievementService } from '@/lib/services/achievement-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { getServerSession } from 'next-auth/next';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [userAchievements, userPoints] = await Promise.all([
      AchievementService.getUserAchievements(session.user.id),
      AchievementService.getUserPoints(session.user.id),
    ]);

    return NextResponse.json(
      createSuccessResponse({
        achievements: userAchievements,
        points: userPoints,
      })
    );
  } catch (error) {
    handleServiceError(error, 'Error fetching user achievements');
    return NextResponse.json(
      createErrorResponse(
        'INTERNAL_ERROR',
        'Failed to fetch user achievements'
      ),
      { status: 500 }
    );
  }
}
