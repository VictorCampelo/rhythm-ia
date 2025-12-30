import { authOptions } from '@/lib/auth';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Unauthorized'),
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const songId = searchParams.get('songId');

    if (!songId) {
      return NextResponse.json(
        createErrorResponse('VALIDATION_ERROR', 'Song ID is required'),
        { status: 400 }
      );
    }

    const userEmail = session.user.email;

    // Fetch user song stats from the existing user route
    const response = await fetch(
      `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/users/${encodeURIComponent(userEmail)}/song-stats/${encodeURIComponent(songId)}`
    );

    if (!response.ok) {
      return NextResponse.json(
        createErrorResponse('FETCH_ERROR', 'Failed to fetch song stats'),
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(createSuccessResponse(data));
  } catch (error) {
    handleServiceError(error, 'Error fetching user song stats');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to fetch user song stats'),
      { status: 500 }
    );
  }
}
