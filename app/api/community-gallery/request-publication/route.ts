import { authOptions } from '@/lib/auth';
import {
  getPublicationRequestsCollection,
  getUserMusicsCollection
} from '@/lib/database/collections';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { PublicationRequest } from '@/lib/types/collections';
import { handleServiceError, logError } from '@/lib/utils/error-handler';
import {
  validateAdditionalInfo,
  validateDescription,
  validateMusicId,
  validatePointPrice,
} from '@/lib/utils/validation';
import { getServerSession } from 'next-auth/next';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      logError(
        'POST /api/community-gallery/request-publication',
        'Unauthorized access attempt'
      );
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Authentication required'),
        { status: 401 }
      );
    }

    const body = await request.json();
    const { musicId, description, additionalInfo, requestedPointPrice } = body;

    // Validate musicId
    const musicIdValidation = validateMusicId(musicId);
    if (!musicIdValidation.valid) {
      logError(
        'POST /api/community-gallery/request-publication',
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

    // Validate description
    const descriptionValidation = validateDescription(description);
    if (!descriptionValidation.valid) {
      logError(
        'POST /api/community-gallery/request-publication',
        `Invalid description: ${descriptionValidation.error || 'unknown error'}`
      );
      return NextResponse.json(
        createErrorResponse(
          'INVALID_DESCRIPTION',
          descriptionValidation.error || 'Invalid description'
        ),
        { status: 400 }
      );
    }

    // Validate additional info
    const additionalInfoValidation = validateAdditionalInfo(additionalInfo);
    if (!additionalInfoValidation.valid) {
      logError(
        'POST /api/community-gallery/request-publication',
        `Invalid additionalInfo: ${additionalInfoValidation.error || 'unknown error'}`
      );
      return NextResponse.json(
        createErrorResponse(
          'INVALID_ADDITIONAL_INFO',
          additionalInfoValidation.error || 'Invalid additional info'
        ),
        { status: 400 }
      );
    }

    // Validate point price
    const pointPriceValidation = validatePointPrice(requestedPointPrice);
    if (!pointPriceValidation.valid) {
      logError(
        'POST /api/community-gallery/request-publication',
        `Invalid point price: ${pointPriceValidation.error || 'unknown error'}`
      );
      return NextResponse.json(
        createErrorResponse(
          'INVALID_PRICE',
          pointPriceValidation.error || 'Invalid point price'
        ),
        { status: 400 }
      );
    }

    // Get music details to validate it exists and belongs to user
    const userMusicsCollection = await getUserMusicsCollection();
    // Try to find by songId first, then by _id
    let music = await userMusicsCollection.findOne({ songId: musicId });

    if (!music) {
      // Try to find by _id in case the musicId is actually the MongoDB _id
      try {
        const { ObjectId } = await import('mongodb');
        if (ObjectId.isValid(musicId)) {
          music = await userMusicsCollection.findOne({ _id: new ObjectId(musicId) });
        }
      } catch (e) {
        // Continue if not a valid ObjectId
      }
    }

    // If still not found, try searching by any field that might contain the musicId
    if (!music) {
      music = await userMusicsCollection.findOne({
        $or: [
          { songId: musicId },
          { _id: musicId },
          { id: musicId },
        ],
      });
    }

    if (!music) {
      logError(
        'POST /api/community-gallery/request-publication',
        `Music not found: ${musicId}`
      );
      return NextResponse.json(
        createErrorResponse('MUSIC_NOT_FOUND', 'Music not found'),
        { status: 404 }
      );
    }

    // Check if music belongs to the user (for studio-created music)
    if (music.isStudioCreated && music.creatorEmail !== session.user.email) {
      logError(
        'POST /api/community-gallery/request-publication',
        `Unauthorized publication request: user ${session.user.email} tried to publish music ${musicId} created by ${music.creatorEmail}`
      );
      return NextResponse.json(
        createErrorResponse(
          'FORBIDDEN',
          'You can only request publication for your own music'
        ),
        { status: 403 }
      );
    }

    // Check if music is already in community gallery
    if (music.isInCommunityGallery) {
      logError(
        'POST /api/community-gallery/request-publication',
        `Music already published: ${musicId}`
      );
      return NextResponse.json(
        createErrorResponse(
          'ALREADY_PUBLISHED',
          'This music is already published in the community gallery'
        ),
        { status: 409 }
      );
    }

    // Check for existing pending publication request (duplicate prevention)
    const publicationRequestsCollection =
      await getPublicationRequestsCollection();
    const existingRequest = await publicationRequestsCollection.findOne({
      musicId,
      userId: session.user.email,
      status: 'pending',
    });

    if (existingRequest) {
      logError(
        'POST /api/community-gallery/request-publication',
        `Duplicate publication request: user ${session.user.email} already has pending request for music ${musicId}`
      );
      return NextResponse.json(
        createErrorResponse(
          'DUPLICATE_REQUEST',
          'A publication request for this music is already pending'
        ),
        { status: 409 }
      );
    }

    // Create publication request
    const publicationRequest: PublicationRequest = {
      userId: session.user.email,
      userEmail: session.user.email,
      musicId,
      title: music.title,
      artist: music.artist,
      description: description.trim(),
      additionalInfo: additionalInfo ? additionalInfo.trim() : '',
      requestedPointPrice,
      status: 'pending',
      requestedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result =
      await publicationRequestsCollection.insertOne(publicationRequest);

    console.log(
      `[PUBLICATION_REQUEST] New request from ${session.user.email} for music ${musicId} (${requestedPointPrice} points)`
    );

    // TODO: Notify admins of new request (implement notification system)

    return NextResponse.json(
      createSuccessResponse({
        requestId: result.insertedId.toString(),
        message:
          'Publication request submitted successfully. Admins will review your request.',
      })
    );
  } catch (error) {
    handleServiceError(
      error,
      'POST /api/community-gallery/request-publication'
    );
    return NextResponse.json(
      createErrorResponse(
        'INTERNAL_ERROR',
        'Failed to create publication request'
      ),
      { status: 500 }
    );
  }
}
