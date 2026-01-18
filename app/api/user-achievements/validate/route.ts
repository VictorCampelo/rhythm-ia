import { authOptions } from '@/lib/auth';
import { AchievementService } from '@/lib/services/achievement-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { getServerSession } from 'next-auth/next';
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const newlyUnlocked = await AchievementService.validateUserAchievements(
      session.user.id
    );

    return NextResponse.json(
      createSuccessResponse({
        newlyUnlocked,
        count: newlyUnlocked.length,
      })
    );
  } catch (error) {
    handleServiceError(error, 'Error validating achievements');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to validate achievements'),
      { status: 500 }
    );
  }
}
