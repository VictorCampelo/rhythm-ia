import { authOptions } from '@/lib/auth';
import { MusicService } from '@/lib/services/music-service';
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

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const exclusiveMusic = await MusicService.getExclusiveMusic(
      session.user.email
    );

    return NextResponse.json(createSuccessResponse(exclusiveMusic));
  } catch (error) {
    handleServiceError(error, 'Error fetching exclusive music');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Internal server error'),
      { status: 500 }
    );
  }
}
