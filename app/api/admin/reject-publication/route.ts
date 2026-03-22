import { authOptions } from '@/lib/auth';
import { getPublicationRequestsCollection } from '@/lib/database/collections';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { checkAdminPermission } from '@/lib/utils/admin-permission';
import { handleServiceError, logError } from '@/lib/utils/error-handler';
import {
  validateRejectionReason,
  validateRequestId,
} from '@/lib/utils/validation';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      logError(
        'POST /api/admin/reject-publication',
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
        'POST /api/admin/reject-publication',
        `Non-admin user ${session.user.email} attempted to reject publication`
      );
      return NextResponse.json(
        createErrorResponse(
          'INSUFFICIENT_PERMISSIONS',
          'Admin permissions required'
        ),
        { status: 403 }
      );
    }

    const { requestId, rejectionReason } = await request.json();

    // Validate request ID
    const requestIdValidation = validateRequestId(requestId);
    if (!requestIdValidation.valid) {
      logError(
        'POST /api/admin/reject-publication',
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

    // Validate rejection reason
    const rejectionReasonValidation = validateRejectionReason(rejectionReason);
    if (!rejectionReasonValidation.valid) {
      logError(
        'POST /api/admin/reject-publication',
        `Invalid rejection reason: ${rejectionReasonValidation.error || 'unknown error'}`
      );
      return NextResponse.json(
        createErrorResponse(
          'INVALID_REASON',
          rejectionReasonValidation.error || 'Invalid rejection reason'
        ),
        { status: 400 }
      );
    }

    const publicationRequestsCollection =
      await getPublicationRequestsCollection();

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
        'POST /api/admin/reject-publication',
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

    const now = new Date();

    // Update PublicationRequest status to rejected
    await publicationRequestsCollection.updateOne(
      { _id: new (await import('mongodb')).ObjectId(requestId) },
      {
        $set: {
          status: 'rejected',
          rejectionReason: rejectionReason.trim(),
          approvedBy: session.user.email, // Track who rejected it
          reviewedAt: now,
          updatedAt: now,
        },
      }
    );

    console.log(
      `[PUBLICATION_REJECTED] Request ${requestId} rejected by ${session.user.email} for user ${publicationRequest.userEmail}. Reason: ${rejectionReason.trim()}`
    );

    // TODO: Implement user notification system

    return NextResponse.json(
      createSuccessResponse({
        requestId,
        status: 'rejected',
        rejectedBy: session.user.email,
        rejectionReason: rejectionReason.trim(),
      })
    );
  } catch (error) {
    handleServiceError(error, 'POST /api/admin/reject-publication');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to reject publication'),
      { status: 500 }
    );
  }
}
