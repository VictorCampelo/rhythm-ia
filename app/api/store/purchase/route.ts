import { authOptions } from '@/lib/auth';
import { purchaseMusic } from '@/lib/services/store-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { getServerSession } from 'next-auth/next';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Unauthorized'),
        { status: 401 }
      );
    }

    const { musicId, cost } = await request.json();

    if (!musicId || !cost) {
      return NextResponse.json(
        createErrorResponse('BAD_REQUEST', 'Missing required fields'),
        { status: 400 }
      );
    }

    const result = await purchaseMusic(session.user.email, musicId, cost);

    if (!result.success) {
      return NextResponse.json(
        createErrorResponse('BAD_REQUEST', result.error || 'Purchase failed'),
        { status: 400 }
      );
    }

    return NextResponse.json(createSuccessResponse({ success: true }));
  } catch (error) {
    handleServiceError(error, 'Error processing music purchase');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Internal server error'),
      { status: 500 }
    );
  }
}
