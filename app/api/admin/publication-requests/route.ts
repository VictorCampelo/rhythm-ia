import { authOptions } from '@/lib/auth';
import {
  getPublicationRequestsCollection,
  getUsersCollection,
} from '@/lib/database/collections';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { checkAdminPermission } from '@/lib/utils/admin-permission';
import { handleServiceError } from '@/lib/utils/error-handler';
import { withSecurity } from '@/lib/utils/api-utils';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

export const GET = withSecurity(async (request: NextRequest) => {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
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
      return NextResponse.json(
        createErrorResponse(
          'INSUFFICIENT_PERMISSIONS',
          'Admin permissions required'
        ),
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || 'pending';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    const publicationRequestsCollection =
      await getPublicationRequestsCollection();
    const usersCollection = await getUsersCollection();

    // Build query filter
    const filter: any = {};
    if (status && status !== 'all') {
      filter.status = status;
    }

    // Get total count for pagination
    const total = await publicationRequestsCollection.countDocuments(filter);

    // Get publication requests with pagination
    const requests = await publicationRequestsCollection
      .find(filter)
      .sort({ requestedAt: -1 }) // Most recent first
      .skip(skip)
      .limit(limit)
      .toArray();

    // Enrich with user details
    const enrichedRequests = await Promise.all(
      requests.map(async request => {
        try {
          const user = await usersCollection.findOne({ id: request.userId });
          return {
            ...request,
            user: user
              ? {
                  id: user.id,
                  name: user.name,
                  image: user.image,
                }
              : null,
          };
        } catch (error) {
          console.error(`Error fetching user ${request.userId}:`, error);
          return {
            ...request,
            user: null,
          };
        }
      })
    );

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json(
      createSuccessResponse({
        requests: enrichedRequests,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1,
        },
      })
    );
  } catch (error) {
    handleServiceError(error, 'GET /api/admin/publication-requests');
    return NextResponse.json(
      createErrorResponse(
        'INTERNAL_ERROR',
        'Failed to fetch publication requests'
      ),
      { status: 500 }
    );
  }
});
