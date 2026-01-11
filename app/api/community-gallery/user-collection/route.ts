import { authOptions } from '@/lib/auth';
import {
  getCommunityGalleryMusicCollection,
  getMusicsCollection,
  getUserMusicCollectionCollection,
} from '@/lib/database/collections';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { getServerSession } from 'next-auth/next';
import { NextResponse } from 'next/server';

/**
 * GET /api/community-gallery/user-collection
 * Returns the authenticated user's collected music with metadata.
 */
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Authentication required'),
        { status: 401 }
      );
    }

    const userId = session.user.id;

    const userCollectionCollection = await getUserMusicCollectionCollection();
    const musicsCollection = await getMusicsCollection();
    const communityGalleryCollection =
      await getCommunityGalleryMusicCollection();

    // Get user's collection
    const userCollection = await userCollectionCollection
      .find({ userId })
      .sort({ addedAt: -1 })
      .toArray();

    if (userCollection.length === 0) {
      return NextResponse.json(
        createSuccessResponse({
          collection: [],
          totalCount: 0,
        })
      );
    }

    // Get music IDs from collection
    const musicIds = userCollection.map(c => c.musicId);

    // Fetch full music details
    const musics = await musicsCollection
      .find({ songId: { $in: musicIds } })
      .toArray();

    // Fetch gallery info for these music items
    const galleryInfo = await communityGalleryCollection
      .find({ musicId: { $in: musicIds } })
      .toArray();

    // Create maps for quick lookup
    const musicMap = new Map(musics.map(m => [m.songId, m]));
    const galleryMap = new Map(galleryInfo.map(g => [g.musicId, g]));

    // Combine collection with music details
    const result = userCollection.map(collectionItem => {
      const music = musicMap.get(collectionItem.musicId);
      const gallery = galleryMap.get(collectionItem.musicId);

      return {
        ...collectionItem,
        music: music
          ? {
              songId: music.songId,
              title: music.title,
              artist: music.artist,
              genre: music.genre,
              difficulty: music.difficulty,
              imageUrl: music.imageUrl,
              musicUrl: music.musicUrl,
              jsonUrl: music.jsonUrl,
              duration: music.duration,
              bpm: music.bpm,
            }
          : null,
        galleryInfo: gallery
          ? {
              pointPrice: gallery.pointPrice,
              creatorEmail: gallery.creatorEmail,
              publishedAt: gallery.publishedAt,
            }
          : null,
      };
    });

    return NextResponse.json(
      createSuccessResponse({
        collection: result,
        totalCount: result.length,
      })
    );
  } catch (error) {
    handleServiceError(error, 'GET /api/community-gallery/user-collection');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to fetch user collection'),
      { status: 500 }
    );
  }
}
