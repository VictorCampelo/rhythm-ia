import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getUserPremiumFeatures } from '@/lib/services/user-service';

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
      hasAdFree: hasAdFree || hasSubscription
    });

  } catch (error) {
    console.error('Error fetching premium status:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
