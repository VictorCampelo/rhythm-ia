import { authOptions } from '@/lib/auth';
import {
  getCommunityGalleryMusicCollection,
  getUserMusicCollectionCollection,
  getUserMusicsCollection,
} from '@/lib/database/collections';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { Music } from '@/lib/types/collections';
import { handleServiceError } from '@/lib/utils/error-handler';
import { getServerSession } from 'next-auth/next';
import { NextResponse } from 'next/server';

/**
 * GET /api/community-gallery/music
 * Returns all published community gallery music with point prices and creator info.
 * Optionally filters by user's collection status.
 */
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;

    const communityGalleryCollection =
      await getCommunityGalleryMusicCollection();
    const userMusicsCollection = await getUserMusicsCollection();

    // Get all published community gallery music
    const galleryMusic = await communityGalleryCollection
      .find({ status: 'published' })
      .toArray();

    if (galleryMusic.length === 0) {
      return NextResponse.json(createSuccessResponse([]));
    }

    // Get the music IDs from gallery
    const musicIds = galleryMusic.map(g => g.musicId);

    // Fetch full music details from userMusics
    const musics = await userMusicsCollection
      .find({ songId: { $in: musicIds } })
      .toArray();

    // Create a map for quick lookup
    const musicMap = new Map(musics.map((m: Music) => [m.songId, m]));

    // Get user's collection if authenticated
    let userCollectionSet = new Set<string>();
    if (userId) {
      const userCollectionCollection = await getUserMusicCollectionCollection();
      const userCollection = await userCollectionCollection
        .find({ userId })
        .toArray();
      userCollectionSet = new Set(userCollection.map(c => c.musicId));
    }

    // Combine gallery info with music details
    const result = galleryMusic.map(gallery => {
      const music = musicMap.get(gallery.musicId);
      return {
        musicId: gallery.musicId,
        title: gallery.title,
        artist: gallery.artist,
        pointPrice: gallery.pointPrice,
        publishedAt: gallery.publishedAt,
        totalPurchases: gallery.totalPurchases,
        totalEarnings: gallery.totalEarnings,
        status: gallery.status,
        music: music
          ? {
              songId: music.songId,
              title: music.title,
              artist: music.artist,
              genre: music.genre,
              difficulty: music.difficulty,
              imageUrl: music.imageUrl,
              musicUrl: music.musicUrl,
              duration: music.duration,
              bpm: music.bpm,
            }
          : null,
        isInUserCollection: userCollectionSet.has(gallery.musicId),
      };
    });

    return NextResponse.json(createSuccessResponse(result));
  } catch (error) {
    handleServiceError(error, 'GET /api/community-gallery/music');
    return NextResponse.json(
      createErrorResponse(
        'INTERNAL_ERROR',
        'Failed to fetch community gallery music'
      ),
      { status: 500 }
    );
  }
}
