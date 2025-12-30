import { UserService } from '@/lib/services/user-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params;
    const user = await UserService.getUserById(decodeURIComponent(userId));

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
