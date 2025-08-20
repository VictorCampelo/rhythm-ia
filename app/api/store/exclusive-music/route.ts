import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { MusicService } from '@/lib/services/music-service';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const exclusiveMusic = await MusicService.getExclusiveMusic(
      session.user.email
    );

    return NextResponse.json(exclusiveMusic);
  } catch (error) {
    console.error('Error fetching exclusive music:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
