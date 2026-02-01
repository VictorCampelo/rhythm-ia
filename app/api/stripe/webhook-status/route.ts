import { authOptions } from '@/lib/auth';
import { connectToDatabase } from '@/lib/database/connection';
import {
    createErrorResponse,
    createSuccessResponse,
} from '@/lib/types/api-response';
import { getServerSession } from 'next-auth/next';
import { NextRequest, NextResponse } from 'next/server';

/**
 * Check webhook events and subscription status
 * Admin only endpoint for debugging
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Authentication required'),
        { status: 401 }
      );
    }

    const { db } = await connectToDatabase();

    // Get recent webhook events
    const webhookEvents = await db
      .collection('webhook_events')
      .find({})
      .sort({ processedAt: -1 })
      .limit(20)
      .toArray();

    // Get user subscription status
    const user = await db.collection('users').findOne({
      email: session.user.email,
    });

    // Get pending subscriptions
    const pendingSubscriptions = await db
      .collection('pending_subscriptions')
      .find({})
      .sort({ createdAt: -1 })
      .limit(10)
      .toArray();

    return NextResponse.json(
      createSuccessResponse({
        user: {
          email: user?.email,
          hasActiveSubscription: user?.hasActiveSubscription,
          subscriptionType: user?.subscriptionType,
          subscriptionStatus: user?.subscriptionStatus,
          subscriptionId: user?.subscriptionId,
          subscriptionPurchasedAt: user?.subscriptionPurchasedAt,
        },
        webhookEvents: webhookEvents.map((e) => ({
          eventType: e.eventType,
          success: e.success,
          message: e.message,
          processedAt: e.processedAt,
        })),
        pendingSubscriptions,
      })
    );
  } catch (error) {
    console.error('❌ Error checking webhook status:', error);
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Failed to check webhook status'),
      { status: 500 }
    );
  }
}
