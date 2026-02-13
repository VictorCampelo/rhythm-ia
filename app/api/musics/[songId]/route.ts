import { MusicService } from '@/lib/services/music-service';
import { createSuccessResponse } from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ songId: string }> }
) {
  try {
    const { songId } = await params;
    const music = await MusicService.getMusicById(songId);

    if (!music) {
      return NextResponse.json({ error: 'Music not found' }, { status: 404 });
    }

    return NextResponse.json(createSuccessResponse(music));
  } catch (error) {
    handleServiceError(error, 'GET /api/musics/[songId]');
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
