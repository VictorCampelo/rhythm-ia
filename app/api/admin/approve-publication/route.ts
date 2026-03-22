import { authOptions } from '@/lib/auth';
import {
  getCommunityGalleryMusicCollection,
  getPublicationRequestsCollection,
  getUserMusicsCollection,
} from '@/lib/database/collections';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { checkAdminPermission } from '@/lib/utils/admin-permission';
import { handleServiceError, logError } from '@/lib/utils/error-handler';
import { validatePointPrice, validateRequestId } from '@/lib/utils/validation';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      logError(
        'POST /api/admin/approve-publication',
        'Unauthorized access attempt'
      );
      return NextResponse.json(
        createErrorResponse(
          'UNAUTHORIZED',
          'Please sign in to access this feature'
        ),
        { status: 401 }
      );
    }

    // Validate admin permissions
    const isAdmin = await checkAdminPermission(session.user.email);
    if (!isAdmin) {
      logError(
        'POST /api/admin/approve-publication',
        `Non-admin user ${session.user.email} attempted to approve publication`
      );
      return NextResponse.json(
        createErrorResponse(
          'INSUFFICIENT_PERMISSIONS',
          'Admin permissions required'
        ),
        { status: 403 }
      );
    }

    const { requestId, approvedPointPrice } = await request.json();

    // Validate request ID
    const requestIdValidation = validateRequestId(requestId);
    if (!requestIdValidation.valid) {
      logError(
        'POST /api/admin/approve-publication',
        `Invalid requestId: ${requestIdValidation.error || 'unknown error'}`
      );
      return NextResponse.json(
        createErrorResponse(
          'INVALID_REQUEST_ID',
          requestIdValidation.error || 'Invalid request ID'
        ),
        { status: 400 }
      );
    }

    // Validate approved point price if provided
    if (approvedPointPrice !== undefined) {
      const pointPriceValidation = validatePointPrice(approvedPointPrice);
      if (!pointPriceValidation.valid) {
        logError(
          'POST /api/admin/approve-publication',
          `Invalid approved point price: ${pointPriceValidation.error || 'unknown error'}`
        );
        return NextResponse.json(
          createErrorResponse(
            'INVALID_PRICE',
            pointPriceValidation.error || 'Invalid point price'
          ),
          { status: 400 }
        );
      }
    }

    const publicationRequestsCollection =
      await getPublicationRequestsCollection();
    const communityGalleryMusicCollection =
      await getCommunityGalleryMusicCollection();
    const userMusicsCollection = await getUserMusicsCollection();

    // Find the publication request
    let publicationRequest;
    try {
      const { ObjectId } = await import('mongodb');
      if (ObjectId.isValid(requestId)) {
        publicationRequest = await publicationRequestsCollection.findOne({
          _id: new ObjectId(requestId),
          status: 'pending',
        });
      }
    } catch (e) {
      console.error('Error finding publication request:', e);
    }

    if (!publicationRequest) {
      logError(
        'POST /api/admin/approve-publication',
        `Publication request not found or already processed: ${requestId}`
      );
      return NextResponse.json(
        createErrorResponse(
          'REQUEST_NOT_FOUND',
          'Publication request not found or already processed'
        ),
        { status: 404 }
      );
    }

    // Find the user music record
    const userMusic = await userMusicsCollection.findOne({
      songId: publicationRequest.musicId,
    });

    if (!userMusic) {
      logError(
        'POST /api/admin/approve-publication',
        `User music not found for request ${requestId}: ${publicationRequest.musicId}`
      );
      return NextResponse.json(
        createErrorResponse('MUSIC_NOT_FOUND', 'Music not found'),
        { status: 404 }
      );
    }

    const finalPointPrice =
      approvedPointPrice !== undefined
        ? approvedPointPrice
        : publicationRequest.requestedPointPrice;
    const now = new Date();

    // Create CommunityGalleryMusic record
    const communityGalleryMusic = {
      musicId: publicationRequest.musicId,
      title: publicationRequest.title,
      artist: publicationRequest.artist,
      creatorEmail: publicationRequest.userEmail,
      pointPrice: finalPointPrice,
      publishedAt: now,
      publishedBy: session.user.email,
      totalPurchases: 0,
      totalEarnings: 0,
      status: 'published' as const,
      createdAt: now,
      updatedAt: now,
    };

    const insertResult = await communityGalleryMusicCollection.insertOne(
      communityGalleryMusic
    );

    // Update PublicationRequest status to approved
    await publicationRequestsCollection.updateOne(
      { _id: new (await import('mongodb')).ObjectId(requestId) },
      {
        $set: {
          status: 'approved',
          approvedBy: session.user.email,
          approvedPointPrice: finalPointPrice,
          reviewedAt: now,
          updatedAt: now,
        },
      }
    );

    console.log(
      `[PUBLICATION_APPROVED] Request ${requestId} approved by ${session.user.email} for user ${publicationRequest.userEmail} (${finalPointPrice} points)`
    );

    // TODO: Implement user notification system

    return NextResponse.json(
      createSuccessResponse({
        requestId,
        status: 'approved',
        approvedBy: session.user.email,
        approvedPointPrice: finalPointPrice,
        communityGalleryId: insertResult.insertedId.toString(),
      })
    );
  } catch (error) {
    handleServiceError(error, 'POST /api/admin/approve-publication');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to approve publication'),
      { status: 500 }
    );
  }
}
