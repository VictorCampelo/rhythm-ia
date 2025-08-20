import { NextRequest, NextResponse } from 'next/server';
import { GameResultService } from '@/lib/services/game-result-service';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params;
    const results = await GameResultService.getUserBestScores(
      decodeURIComponent(userId)
    );

    return NextResponse.json({ results, total: results.length });
  } catch (error) {
    console.error('Error fetching user best scores:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
