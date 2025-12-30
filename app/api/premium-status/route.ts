import { authOptions } from '@/lib/auth';
import { getUserPremiumFeatures } from '@/lib/services/user-service';
import { createErrorResponse } from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userEmail = session.user.email;
    const premiumFeatures = await getUserPremiumFeatures(userEmail);

    const hasSubscription = premiumFeatures.includes('premium_subscription');
    const hasAdFree = premiumFeatures.includes('ad_free');

    return NextResponse.json({
      features: premiumFeatures,
      hasSubscription,
      hasAdFree: hasAdFree || hasSubscription,
    });
  } catch (error) {
    handleServiceError(error, 'Error fetching premium status');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Internal server error'),
      { status: 500 }
    );
  }
}
