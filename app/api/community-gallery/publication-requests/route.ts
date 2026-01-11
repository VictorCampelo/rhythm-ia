import { authOptions } from '@/lib/auth';
import { getPublicationRequestsCollection } from '@/lib/database/collections';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { getServerSession } from 'next-auth/next';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Authentication required'),
        { status: 401 }
      );
    }

    const publicationRequestsCollection =
      await getPublicationRequestsCollection();

    // Get all publication requests for the current user
    const requests = await publicationRequestsCollection
      .find({ userId: session.user.email })
      .sort({ requestedAt: -1 }) // Most recent first
      .toArray();

    // Transform the data to include only necessary fields for the frontend
    const formattedRequests = requests.map(request => ({
      id: request._id?.toString(),
      musicId: request.musicId,
      title: request.title,
      artist: request.artist,
      description: request.description,
      additionalInfo: request.additionalInfo,
      requestedPointPrice: request.requestedPointPrice,
      status: request.status,
      rejectionReason: request.rejectionReason,
      approvedBy: request.approvedBy,
      approvedPointPrice: request.approvedPointPrice,
      requestedAt: request.requestedAt,
      reviewedAt: request.reviewedAt,
    }));

    return NextResponse.json(
      createSuccessResponse({
        requests: formattedRequests,
      })
    );
  } catch (error) {
    handleServiceError(
      error,
      'GET /api/community-gallery/publication-requests'
    );
    return NextResponse.json(
      createErrorResponse(
        'INTERNAL_ERROR',
        'Failed to fetch publication requests'
      ),
      { status: 500 }
    );
  }
}
