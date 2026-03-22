import { authOptions } from '@/lib/auth';
import clientPromise from '@/lib/database/mongodb';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { checkAdminPermission } from '@/lib/utils/admin-permission';
import { getServerSession } from 'next-auth/next';
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin (using RBAC instead of hardcoded email)
    const isAdmin = await checkAdminPermission(session.user.email);
    if (!isAdmin) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    const client = await clientPromise;
    const db = client.db();

    // Premium music configuration
    const premiumMusicUpdates = [
      {
        songId: 'teste',
        premiumFields: {
          isPremium: true,
          premiumLevel: 'premium',
          requiresSubscription: true,
          accessLevel: 'premium',
          isExclusive: false,
          premiumFeatures: ['MUSIC_PREMIUM_SONGS'],
        },
      },
      {
        songId: 'Funky Giraffe - Are You Ready for Me Baby',
        premiumFields: {
          isPremium: true,
          premiumLevel: 'premium_plus',
          requiresSubscription: true,
          accessLevel: 'premium_plus',
          isExclusive: true,
          exclusiveUntil: new Date('2025-12-31'),
          premiumFeatures: ['MUSIC_EXCLUSIVE_SONGS', 'MUSIC_PREMIUM_SONGS'],
        },
      },
      {
        songId: 'example_song_1',
        premiumFields: {
          isPremium: true,
          premiumLevel: 'premium',
          requiresSubscription: true,
          accessLevel: 'premium',
          isExclusive: false,
          premiumFeatures: ['MUSIC_PREMIUM_SONGS'],
        },
      },
      {
        songId: 'example_song_2',
        premiumFields: {
          isPremium: true,
          premiumLevel: 'premium_plus',
          requiresSubscription: true,
          accessLevel: 'premium_plus',
          isExclusive: true,
          exclusiveUntil: new Date('2025-12-31'),
          premiumFeatures: ['MUSIC_EXCLUSIVE_SONGS', 'MUSIC_PREMIUM_SONGS'],
        },
      },
    ];

    const results = [];

    for (const update of premiumMusicUpdates) {
      try {
        const result = await db.collection('musics').updateOne(
          { songId: update.songId },
          {
            $set: {
              ...update.premiumFields,
              updatedAt: new Date(),
            },
          }
        );

        if (result.matchedCount > 0) {
          results.push({
            songId: update.songId,
            success: true,
            updated: result.modifiedCount > 0,
            premiumFields: update.premiumFields,
          });
        } else {
          results.push({
            songId: update.songId,
            success: false,
            error: 'Song not found',
          });
        }
      } catch (error) {
        results.push({
          songId: update.songId,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    return NextResponse.json(
      createSuccessResponse({
        message: 'Premium music seeded successfully',
        results,
      })
    );
  } catch (error) {
    handleServiceError(error, 'POST /api/admin/seed-premium-music');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to seed premium music'),
      { status: 500 }
    );
  }
}
