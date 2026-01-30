import { authOptions } from '@/lib/auth';
import {
  getCommunityGalleryMusicCollection,
  getUserMusicCollectionCollection,
} from '@/lib/database/collections';
import {
  createPurchaseTransaction,
  creditPointsToCreator,
  deductPointsFromUser,
} from '@/lib/services/music-purchase-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError, logError } from '@/lib/utils/error-handler';
import { validateMusicId } from '@/lib/utils/validation';
import { getServerSession } from 'next-auth/next';
import { NextRequest, NextResponse } from 'next/server';

interface AddToCollectionRequest {
  musicId: string;
}

/**
 * POST /api/community-gallery/add-to-collection
 * Adds music to user's collection.
 * - Validates user has sufficient points for paid music
 * - Deducts points from user account
 * - Creates UserMusicCollection record
 * - Credits creator with points if applicable
 * - Prevents duplicate collection additions
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || !session?.user?.email) {
      logError(
        'POST /api/community-gallery/add-to-collection',
        'Unauthorized access attempt'
      );
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Authentication required'),
        { status: 401 }
      );
    }

    const userId = session.user.id;
    const userEmail = session.user.email;

    const body: AddToCollectionRequest = await request.json();
    const { musicId } = body;

    // Validate musicId
    const musicIdValidation = validateMusicId(musicId);
    if (!musicIdValidation.valid) {
      logError(
        'POST /api/community-gallery/add-to-collection',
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

    const communityGalleryCollection =
      await getCommunityGalleryMusicCollection();
    const userCollectionCollection = await getUserMusicCollectionCollection();

    // Check if music exists in community gallery
    const galleryMusic = await communityGalleryCollection.findOne({
      musicId,
      status: 'published',
    });

    if (!galleryMusic) {
      logError(
        'POST /api/community-gallery/add-to-collection',
        `Music not found: ${musicId}`
      );
      return NextResponse.json(
        createErrorResponse(
          'MUSIC_NOT_FOUND',
          'Music not found in community gallery'
        ),
        { status: 404 }
      );
    }

    // Check if already in user's collection (duplicate prevention)
    const existingCollection = await userCollectionCollection.findOne({
      userId,
      musicId,
    });

    if (existingCollection) {
      logError(
        'POST /api/community-gallery/add-to-collection',
        `Duplicate addition attempt: user ${userId} tried to add music ${musicId} which is already in collection`
      );
      return NextResponse.json(
        createErrorResponse(
          'ALREADY_IN_COLLECTION',
          'Music is already in your collection'
        ),
        { status: 409 }
      );
    }

    const pointPrice = galleryMusic.pointPrice || 0;
    const isFree = pointPrice === 0;
    const creatorEmail = galleryMusic.creatorEmail;

    // Handle paid music
    if (!isFree) {
      // Deduct points from buyer using music purchase service
      const deductionResult = await deductPointsFromUser(
        userId,
        pointPrice,
        galleryMusic.title
      );

      if (!deductionResult.success) {
        logError(
          'POST /api/community-gallery/add-to-collection',
          `Insufficient points for user ${userId}: required ${pointPrice}, available ${deductionResult.previousBalance}`
        );
        return NextResponse.json(
          createErrorResponse(
            'INSUFFICIENT_POINTS',
            deductionResult.error || 'Failed to deduct points'
          ),
          { status: 400 }
        );
      }

      // Credit points to creator (if not buying own music)
      if (creatorEmail && creatorEmail !== userEmail) {
        const creditResult = await creditPointsToCreator(
          creatorEmail,
          pointPrice,
          galleryMusic.title
        );

        if (!creditResult.success) {
          logError(
            'POST /api/community-gallery/add-to-collection',
            `Failed to credit creator ${creatorEmail}: ${creditResult.error}`
          );
          // Continue anyway - buyer's points were deducted
        }
      }

      // Create purchase transaction record for audit trail
      const transactionResult = await createPurchaseTransaction(
        userId,
        userEmail,
        musicId,
        creatorEmail || '',
        pointPrice
      );

      if (!transactionResult.success) {
        logError(
          'POST /api/community-gallery/add-to-collection',
          `Failed to create purchase transaction: ${transactionResult.error}`
        );
        // Continue anyway - points were already deducted and credited
      }
    }

    // Add to user's collection
    const now = new Date();
    await userCollectionCollection.insertOne({
      userId,
      musicId,
      addedAt: now,
      source: isFree ? 'free' : 'purchased',
      createdAt: now,
    });

    console.log(
      `[ADD_TO_COLLECTION] User ${userId} added music ${musicId} (${isFree ? 'free' : `${pointPrice} points`})`
    );

    return NextResponse.json(
      createSuccessResponse({
        message: isFree
          ? 'Music added to collection'
          : `Music purchased for ${pointPrice} points`,
        musicId,
        pointsSpent: isFree ? 0 : pointPrice,
      })
    );
  } catch (error) {
    handleServiceError(error, 'POST /api/community-gallery/add-to-collection');
    return NextResponse.json(
      createErrorResponse(
        'INTERNAL_ERROR',
        'Failed to add music to collection'
      ),
      { status: 500 }
    );
  }
}
