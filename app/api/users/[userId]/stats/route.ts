import { NextRequest, NextResponse } from 'next/server';
import { UserStatsService } from '@/lib/services/user-stats-service';

export async function GET(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const userId = decodeURIComponent(params.userId);
    const stats = await UserStatsService.getStats(userId);
    if (!stats) {
      return NextResponse.json({ error: 'Stats not found' }, { status: 404 });
    }
    return NextResponse.json(stats);
  } catch (error) {
    console.error('Error fetching user stats:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
