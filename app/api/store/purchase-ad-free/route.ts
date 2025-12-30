import { authOptions } from '@/lib/auth';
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

    const AD_FREE_COST = 500; // 500 points for ad-free experience

    const result = await purchasePremiumFeature(
      session.user.email,
      'ad_free',
      AD_FREE_COST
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
