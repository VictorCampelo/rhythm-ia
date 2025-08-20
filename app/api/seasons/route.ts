import { NextRequest, NextResponse } from 'next/server';
import { SeasonService } from '@/lib/services/season-service';

export async function GET() {
  try {
    const seasons = await SeasonService.getAllSeasons();
    return NextResponse.json(seasons);
  } catch (error) {
    console.error('Error fetching seasons:', error);
    return NextResponse.json(
      { error: 'Failed to fetch seasons' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const season = await SeasonService.createSeason(body);
    return NextResponse.json(season, { status: 201 });
  } catch (error) {
    console.error('Error creating season:', error);
    return NextResponse.json(
      { error: 'Failed to create season' },
      { status: 500 }
    );
  }
}
