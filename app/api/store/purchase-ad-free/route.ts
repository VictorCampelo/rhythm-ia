import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { purchasePremiumFeature } from '@/lib/services/store-service';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const AD_FREE_COST = 500; // 500 points for ad-free experience
    
    const result = await purchasePremiumFeature(
      session.user.email,
      'ad_free',
      AD_FREE_COST
    );

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Ad-free experience activated!'
    });

  } catch (error) {
    console.error('Error purchasing ad-free:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}