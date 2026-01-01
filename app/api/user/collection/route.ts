import { authOptions } from '@/lib/auth';
import { connectToDatabase } from '@/lib/database/connection';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        createErrorResponse(
          'UNAUTHORIZED',
          'Please sign in to view your collection'
        ),
        { status: 401 }
      );
    }

    const { db } = await connectToDatabase();
    const { searchParams } = new URL(request.url);

    const userId = session.user.id;
    const status = searchParams.get('status');
    const isPublic = searchParams.get('isPublic');
    const tag = searchParams.get('tag');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');
    const skip = (page - 1) * limit;

    const query: any = {
      userId,
    };

    if (status && status !== 'all') {
      query.status = status;
    }

    if (isPublic && isPublic !== 'all') {
      query.isPublic = isPublic === 'true';
    }

    if (tag) {
      query.tags = { $in: [tag] };
    }

    const [musics, total] = await Promise.all([
      db
        .collection('user-musics')
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .toArray(),
      db.collection('user-musics').countDocuments(query),
    ]);

    return NextResponse.json(
      createSuccessResponse({
        musics: musics.map(music => ({
          songId: music.musicId || music.songId,
          title: music.title,
          artist: music.artist,
          genre: music.genre,
          difficulty: music.difficulty,
          imageUrl:
            music.backgroundImageUrl ||
            music.imageUrl ||
            '/placeholder-logo.png',
          musicUrl: music.audioUrl || music.musicUrl || '',
          jsonUrl: music.jsonUrl || '',
          isPublic: music.isPublic || false,
          status: music.status || 'published',
          version: music.version || 1,
          tags: music.tags || [],
          createdAt: music.createdAt,
          updatedAt: music.updatedAt,
        })),
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      })
    );
  } catch (error) {
    handleServiceError(error, 'GET /api/user/collection');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to fetch collection'),
      { status: 500 }
    );
  }
}
