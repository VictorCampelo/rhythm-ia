import { NextResponse } from 'next/server';
// MusicService not needed for this endpoint
import { getMusicsCollection } from '@/lib/database/collections';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';

export async function GET() {
  try {
    const musicsCollection = await getMusicsCollection();

    const allMusics = await musicsCollection.find({}).toArray();

    const season1Songs = [
      'Are You Ready for Me Baby',
      'Break It Down',
      'Black Hole Blues',
      'Time to Move',
      'Bad Girls',
      'Sweatshirts',
      'Kissing the Moon',
      'Abraços e Beijo',
    ];
    const season2Songs = ['Sweatshirts', 'Kissing the Moon'];

    let updatedCount = 0;

    for (const music of allMusics) {
      let seasonId = null;

      if (season1Songs.includes(music.title)) {
        seasonId = 'season-1';
      } else if (season2Songs.includes(music.title)) {
        seasonId = 'season-2';
      }

      if (seasonId && music.seasonId !== seasonId) {
        await musicsCollection.updateOne(
          { _id: music._id },
          { $set: { seasonId, updatedAt: new Date() } }
        );
        updatedCount++;
      }
    }

    return NextResponse.json(
      createSuccessResponse({
        message: 'Music seasons updated successfully!',
        updatedCount,
      })
    );
  } catch (error) {
    handleServiceError(error, 'Error updating music seasons');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to update music seasons'),
      { status: 500 }
    );
  }
}
