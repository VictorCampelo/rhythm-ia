import { NextRequest, NextResponse } from 'next/server';
import {
  GameResultService,
  LeaderboardFilters,
} from '@/lib/services/game-result-service';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const filters: LeaderboardFilters = {
      period:
        (searchParams.get('period') as LeaderboardFilters['period']) ||
        'all_time',
      platform:
        (searchParams.get('platform') as LeaderboardFilters['platform']) ||
        'all',
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '10'),
    };

    const leaderboard = await GameResultService.getLeaderboard(filters);
    return NextResponse.json(leaderboard);
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
