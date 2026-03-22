import { authOptions } from '@/lib/auth';
import { connectToDatabase } from '@/lib/database/connection';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { stripe } from '@/lib/utils/stripe-server';
import { getServerSession } from 'next-auth/next';
import { NextResponse } from 'next/server';

/**
 * Manual endpoint to activate subscription for testing/debugging
 * This helps when webhooks are delayed or not working
 */
export async function POST() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Authentication required'),
        { status: 401 }
      );
    }

    const { db } = await connectToDatabase();

    // Get user's active subscriptions from Stripe
    const subscriptions = await stripe.subscriptions.list({
      limit: 10,
    });

    console.log(`🔍 Checking subscriptions for ${session.user.email}`);

    // Find subscription for this user
    const userSubscription = subscriptions.data.find(
      sub => sub.metadata?.userEmail === session.user.email && 
             (sub.status === 'active' || sub.status === 'trialing')
    );

    if (!userSubscription) {
      console.log(`❌ No active subscription found for ${session.user.email}`);
      return NextResponse.json(
        createErrorResponse('NOT_FOUND', 'No active subscription found'),
        { status: 404 }
      );
    }

    console.log(`✅ Found subscription: ${userSubscription.id}`, {
      status: userSubscription.status,
      planId: userSubscription.metadata?.planId,
    });

    // Activate subscription in database
    const planId = userSubscription.metadata?.planId || 'unknown';

    // Use trial_end if available, otherwise use a default expiry (30 days from now)
    let subscriptionExpiresAt = new Date();
    if (userSubscription.trial_end) {
      subscriptionExpiresAt = new Date(userSubscription.trial_end * 1000);
    } else {
      // Default to 30 days from now if no trial end date
      subscriptionExpiresAt.setDate(subscriptionExpiresAt.getDate() + 30);
    }

    await db.collection('users').updateOne(
      { email: session.user.email },
      {
        $set: {
          hasActiveSubscription: true,
          subscriptionType: planId,
          subscriptionId: userSubscription.id,
          subscriptionStatus: userSubscription.status,
          subscriptionPurchasedAt: new Date(),
          subscriptionExpiresAt: subscriptionExpiresAt,
          isYearlySubscription: planId.includes('yearly'),
          updatedAt: new Date(),
        },
      },
      { upsert: true }
    );

    console.log(`✅ Subscription activated for ${session.user.email}`);

    return NextResponse.json(
      createSuccessResponse({
        message: 'Subscription activated successfully',
        subscription: {
          id: userSubscription.id,
          status: userSubscription.status,
          planId,
          email: session.user.email,
        },
      })
    );
  } catch (error) {
    console.error('❌ Error activating subscription:', error);
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to activate subscription'),
      { status: 500 }
    );
  }
}
