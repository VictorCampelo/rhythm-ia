import { authOptions } from '@/lib/auth';
import { purchaseSubscription } from '@/lib/services/store-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { getServerSession } from 'next-auth';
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

    const { planId, cost, isYearly, duration } = await request.json();

    if (!planId || !cost || duration === undefined) {
      return NextResponse.json(
        createErrorResponse('BAD_REQUEST', 'Missing required fields'),
        { status: 400 }
      );
    }

    const result = await purchaseSubscription(
      session.user.email,
      planId,
      cost,
      isYearly || false,
      duration || 30
    );

    if (!result.success) {
      return NextResponse.json(
        createErrorResponse(
          'BAD_REQUEST',
          result.error || 'Subscription failed'
        ),
        { status: 400 }
      );
    }

    return NextResponse.json(createSuccessResponse({ success: true }));
  } catch (error) {
    handleServiceError(error, 'Error processing subscription');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Internal server error'),
      { status: 500 }
    );
  }
}
