import { authOptions } from '@/lib/auth';
import { getUserMusicCollectionCollection } from '@/lib/database/collections';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError, logError } from '@/lib/utils/error-handler';
import { validateMusicId } from '@/lib/utils/validation';
import { getServerSession } from 'next-auth/next';
import { NextRequest, NextResponse } from 'next/server';
import { withSecurity } from '@/lib/utils/api-utils';

interface RemoveFromCollectionRequest {
  musicId: string;
}

/**
 * POST /api/community-gallery/remove-from-collection
 * Removes music from user's collection.
 */
export const POST = withSecurity(async (request: NextRequest) => {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      logError(
        'POST /api/community-gallery/remove-from-collection',
        'Unauthorized access attempt'
      );
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Authentication required'),
        { status: 401 }
      );
    }

    const userId = session.user.id;

    const body: RemoveFromCollectionRequest = await request.json();
    const { musicId } = body;

    // Validate musicId
    const musicIdValidation = validateMusicId(musicId);
    if (!musicIdValidation.valid) {
      logError(
        'POST /api/community-gallery/remove-from-collection',
        `Invalid musicId: ${musicIdValidation.error || 'unknown error'}`
      );
      return NextResponse.json(
        createErrorResponse(
          'INVALID_MUSIC_ID',
          musicIdValidation.error || 'Invalid music ID'
        ),
        { status: 400 }
      );
    }

    const userCollectionCollection = await getUserMusicCollectionCollection();

    // Check if music exists in user's collection
    const existingCollection = await userCollectionCollection.findOne({
      userId,
      musicId,
    });

    if (!existingCollection) {
      logError(
        'POST /api/community-gallery/remove-from-collection',
        `Music not in collection: user ${userId} tried to remove music ${musicId} that is not in their collection`
      );
      return NextResponse.json(
        createErrorResponse(
          'NOT_IN_COLLECTION',
          'Music is not in your collection'
        ),
        { status: 404 }
      );
    }

    // Delete from collection
    await userCollectionCollection.deleteOne({
      userId,
      musicId,
    });

    console.log(
      `[REMOVE_FROM_COLLECTION] User ${userId} removed music ${musicId}`
    );

    return NextResponse.json(
      createSuccessResponse({
        message: 'Music removed from collection',
        musicId,
      })
    );
  } catch (error) {
    handleServiceError(
      error,
      'POST /api/community-gallery/remove-from-collection'
    );
    return NextResponse.json(
      createErrorResponse(
        'INTERNAL_ERROR',
        'Failed to remove music from collection'
      ),
      { status: 500 }
    );
  }
});
