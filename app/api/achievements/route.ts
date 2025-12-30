import { NextResponse } from 'next/server';
import { AchievementService } from '@/lib/services/achievement-service';
import {
  createSuccessResponse,
  createErrorResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';

export async function GET() {
  try {
    const achievements = await AchievementService.getAllAchievements();
    return NextResponse.json(createSuccessResponse(achievements));
  } catch (error) {
    handleServiceError(error, 'GET /api/achievements');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to fetch achievements'),
      { status: 500 }
    );
  }
}
