import { authOptions } from '@/lib/auth';
import { getSubscriptionStatus } from '@/lib/services/store-service';
import {
  getUserConsumableBalances,
  getUserPoints,
  getUserPremiumFeatures,
} from '@/lib/services/user-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { getServerSession } from 'next-auth/next';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [
      premiumFeatures,
      subscriptionStatus,
      userPoints,
      consumableBalances,
    ] = await Promise.all([
      getUserPremiumFeatures(session.user.email || ''),
      getSubscriptionStatus(session.user.email || ''),
      getUserPoints(session.user.id),
      getUserConsumableBalances(session.user.id),
    ]);

    return NextResponse.json(
      createSuccessResponse({
        points: userPoints?.totalPoints || 0,
        premiumFeatures: premiumFeatures || [],
        consumableBalances: consumableBalances || {},
        ...subscriptionStatus,
      })
    );
  } catch (error) {
    handleServiceError(error, 'Error fetching user points');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to fetch user points'),
      { status: 500 }
    );
  }
}
