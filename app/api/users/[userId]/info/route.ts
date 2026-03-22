import { authOptions } from '@/lib/auth';
import { UserService } from '@/lib/services/user-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Please sign in'),
        { status: 401 }
      );
    }

    const { userId } = await params;
    const decodedId = decodeURIComponent(userId);

    // IDOR guard: only allow users to view their own profile
    // (admins may bypass this if needed in a separate admin endpoint)
    const sessionUserId = session.user.id || session.user.email;
    if (sessionUserId !== decodedId && session.user.email !== decodedId) {
      return NextResponse.json(
        createErrorResponse('FORBIDDEN', 'You can only view your own profile'),
        { status: 403 }
      );
    }

    const user = await UserService.getUserById(decodedId);

    if (!user) {
      return NextResponse.json(
        createErrorResponse('NOT_FOUND', 'User not found'),
        { status: 404 }
      );
    }
    return NextResponse.json(createSuccessResponse(user));
  } catch (error) {
    handleServiceError(error, 'Error fetching user info');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to fetch user info'),
      { status: 500 }
    );
  }
}
