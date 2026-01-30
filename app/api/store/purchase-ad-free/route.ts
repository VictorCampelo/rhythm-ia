import { authOptions } from '@/lib/auth';
import { STORE_ITEM_COST_BY_ID } from '@/lib/constants/economy';
import { purchasePremiumFeature } from '@/lib/services/store-service';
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

    const adFreeCost = STORE_ITEM_COST_BY_ID['ad_free'] ?? 500;

    const result = await purchasePremiumFeature(
      session.user.email,
      'ad_free',
      adFreeCost
    );

    if (!result.success) {
      return NextResponse.json(
        createErrorResponse('BAD_REQUEST', result.error || 'Purchase failed'),
        { status: 400 }
      );
    }

    return NextResponse.json(
      createSuccessResponse({
        success: true,
        message: 'Ad-free experience activated!',
      })
    );
  } catch (error) {
    handleServiceError(error, 'Error purchasing ad-free');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Internal server error'),
      { status: 500 }
    );
  }
}
