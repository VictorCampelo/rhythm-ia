import { AchievementService } from '@/lib/services/achievement-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params;
    const [userAchievements, userPoints] = await Promise.all([
      AchievementService.getUserAchievements(decodeURIComponent(userId)),
      AchievementService.getUserPoints(decodeURIComponent(userId)),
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
