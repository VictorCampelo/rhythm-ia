import { getUserMusicsCollection } from '@/lib/database/collections';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { ApiContext, withAuth } from '@/lib/utils/api-utils';
import { handleServiceError } from '@/lib/utils/error-handler';
import { NextRequest, NextResponse } from 'next/server';

export const GET = withAuth(
  async (request: NextRequest, { user }: ApiContext) => {
    try {
      const userMusics = await getUserMusicsCollection();
      const { searchParams } = new URL(request.url);

      const status = searchParams.get('status');
      const isPublic = searchParams.get('isPublic');
      const tag = searchParams.get('tag');
      const search = searchParams.get('search')?.trim();
      const genre = searchParams.get('genre');
      const page = Number.parseInt(searchParams.get('page') || '1');
      const limit = Number.parseInt(searchParams.get('limit') || '12');
      const skip = (page - 1) * limit;

      const query: any = {
        userId: user.id,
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

      if (genre && genre !== 'all') {
        query.genre = genre;
      }

      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { artist: { $regex: search, $options: 'i' } },
        ];
      }

      const baseQuery = { userId: user.id };
      const [musics, total, genres] = await Promise.all([
        userMusics
          .find(query)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .toArray(),
        userMusics.countDocuments(query),
        userMusics.distinct('genre', baseQuery),
      ]);

      const genresSorted = (genres as string[]).filter(Boolean).sort();

      return NextResponse.json(
        createSuccessResponse({
          musics: musics.map((music: any) => ({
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
          genres: genresSorted,
        })
      );
    } catch (error) {
      handleServiceError(error, 'GET /api/users/me/collection');
      return NextResponse.json(
        createErrorResponse('INTERNAL_ERROR', 'Failed to fetch collection'),
        { status: 500 }
      );
    }
  }
);
