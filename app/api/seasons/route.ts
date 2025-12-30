import { SeasonService } from '@/lib/services/season-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  try {
    const seasons = await SeasonService.getAllSeasons();
    return NextResponse.json(createSuccessResponse(seasons));
  } catch (error) {
    handleServiceError(error, 'Error fetching seasons');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to fetch seasons'),
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const season = await SeasonService.createSeason(body);
    return NextResponse.json(createSuccessResponse(season), { status: 201 });
  } catch (error) {
    handleServiceError(error, 'Error creating season');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to create season'),
      { status: 500 }
    );
  }
}
