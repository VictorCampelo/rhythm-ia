import { NextResponse } from 'next/server';
import clientPromise from '@/lib/database/mongodb';
import {
  createSuccessResponse,
  createErrorResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';

export async function POST() {
  try {
    const client = await clientPromise;
    const db = client.db();

    // Get all musics
    const musics = await db.collection('musics').find({}).toArray();

    let updatedCount = 0;
    const updates = [];

    for (const music of musics) {
      let needsUpdate = false;
      const updateData: any = {};

      // Fix songs that are marked as premium but shouldn't be
      if (music.isPremium && !music.isExclusive) {
        // Only keep premium for songs that are actually premium content
        // For now, let's mark most songs as free unless they're truly premium
        if (
          music.genre === 'exclusive' ||
          music.title.includes('Premium') ||
          music.artist.includes('Premium')
        ) {
          // Keep as premium
        } else {
          updateData.isPremium = false;
          needsUpdate = true;
        }
      }

      // Fix songs that are marked as exclusive but shouldn't be
      if (music.isExclusive && !music.isPremium) {
        // Only keep exclusive for songs that are actually exclusive content
        if (
          music.genre === 'exclusive' ||
          music.title.includes('Exclusive') ||
          music.artist.includes('Exclusive')
        ) {
          // Keep as exclusive
        } else {
          updateData.isExclusive = false;
          needsUpdate = true;
        }
      }

      // Set proper accessLevel for premium songs
      if (music.isPremium && !music.accessLevel) {
        updateData.accessLevel = 'premium';
        needsUpdate = true;
      }

      // Set proper accessLevel for exclusive songs
      if (music.isExclusive && !music.accessLevel) {
        updateData.accessLevel = 'premium_plus';
        needsUpdate = true;
      }

      if (needsUpdate) {
        updates.push({
          songId: music.songId,
          updates: updateData,
        });

        await db
          .collection('musics')
          .updateOne({ songId: music.songId }, { $set: updateData });
        updatedCount++;
      }
    }

    return NextResponse.json(
      createSuccessResponse({
        message: 'Music premium status updated successfully',
        totalSongs: musics.length,
        updatedSongs: updatedCount,
        updates: updates,
      })
    );
  } catch (error) {
    handleServiceError(error, 'POST /api/admin/fix-music-premium-status');
    return NextResponse.json(
      createErrorResponse(
        'INTERNAL_ERROR',
        'Failed to update music premium status'
      ),
      { status: 500 }
    );
  }
}
