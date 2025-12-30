import { authOptions } from '@/lib/auth';
import { PremiumService } from '@/lib/services/premium-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { getServerSession } from 'next-auth/next';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Unauthorized'),
        { status: 401 }
      );
    }

    const { featureId } = await request.json();
    if (!featureId) {
      return NextResponse.json(
        createErrorResponse('FEATURE_ID_REQUIRED', 'Feature ID is required'),
        { status: 400 }
      );
    }

    const success = await PremiumService.purchaseFeature(
      session.user.id,
      featureId
    );

    if (!success) {
      return NextResponse.json(
        createErrorResponse('PURCHASE_FAILED', 'Purchase failed'),
        { status: 400 }
      );
    }

    return NextResponse.json(createSuccessResponse({ success: true }));
  } catch (error) {
    console.error('Error purchasing premium feature:', error);
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Internal server error'),
      { status: 500 }
    );
  }
}
