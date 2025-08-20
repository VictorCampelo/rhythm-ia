import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import clientPromise from '@/lib/database/mongodb';

export async function POST() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    if (session.user.email !== 'toptoolshunter@gmail.com') {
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

    return NextResponse.json({
      message: 'Premium music seeded successfully',
      results,
    });
  } catch (error) {
    console.error('Error seeding premium music:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
