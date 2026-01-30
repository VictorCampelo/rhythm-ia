import { authOptions } from '@/lib/auth';
import { STORE_ITEM_COST_BY_ID } from '@/lib/constants/economy';
import {
  purchaseMusic,
  purchasePremiumFeature,
} from '@/lib/services/store-service';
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

    const body = await request.json();
    const { itemId, musicId, cost: clientCost } = body;

    if (itemId) {
      const cost = STORE_ITEM_COST_BY_ID[itemId];
      if (cost === undefined) {
        return NextResponse.json(
          createErrorResponse('BAD_REQUEST', 'Invalid item'),
          { status: 400 }
        );
      }
      const result = await purchasePremiumFeature(
        session.user.email,
        itemId,
        cost
      );
      if (!result.success) {
        return NextResponse.json(
          createErrorResponse('BAD_REQUEST', result.error || 'Purchase failed'),
          { status: 400 }
        );
      }
      return NextResponse.json(createSuccessResponse({ success: true }));
    }

    if (musicId != null && clientCost != null) {
      const result = await purchaseMusic(
        session.user.email,
        musicId,
        Number(clientCost)
      );
      if (!result.success) {
        return NextResponse.json(
          createErrorResponse('BAD_REQUEST', result.error || 'Purchase failed'),
          { status: 400 }
        );
      }
      return NextResponse.json(createSuccessResponse({ success: true }));
    }

    return NextResponse.json(
      createErrorResponse('BAD_REQUEST', 'Missing itemId or musicId'),
      { status: 400 }
    );
  } catch (error) {
    handleServiceError(error, 'Error processing purchase');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Internal server error'),
      { status: 500 }
    );
  }
}
