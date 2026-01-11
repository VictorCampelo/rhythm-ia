import clientPromise from '@/lib/database/mongodb';
import { addUserPoints } from '@/lib/services/user-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { stripe } from '@/lib/utils/stripe-server';
import { headers } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

export async function POST(request: NextRequest) {
  // Check if Stripe is properly configured
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) {
    console.warn('Stripe is not configured. Webhook processing skipped.');
    return NextResponse.json(
      createErrorResponse('SERVICE_UNAVAILABLE', 'Stripe is not configured'),
      { status: 503 }
    );
  }

  const body = await request.text();
  const headersList = await headers();
  const signature = headersList.get('stripe-signature');

  if (!signature) {
    return NextResponse.json(
      createErrorResponse('BAD_REQUEST', 'Missing signature'),
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    handleServiceError(err, 'Webhook signature verification failed');
    return NextResponse.json(
      createErrorResponse('BAD_REQUEST', 'Invalid signature'),
      { status: 400 }
    );
  }

  try {
    const client = await clientPromise;
    const db = client.db();

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const { type, userId, userEmail, amount, planId } =
          session.metadata || {};

        if (type === 'points' && userId && userEmail && amount) {
          // Add points to user account
          const pointsToAdd = parseInt(amount);
          await addUserPoints(userId, pointsToAdd, 'Points Purchase');

          // Log the transaction
          await db.collection('point_transactions').insertOne({
            userId,
            userEmail,
            points: pointsToAdd,
            reason: 'Points Purchase',
            timestamp: new Date(),
            type: 'purchase',
            stripeSessionId: session.id,
          });
        } else if (type === 'subscription' && userEmail && planId) {
          // Handle subscription activation
          const subscription = await stripe.subscriptions.retrieve(
            session.subscription as string
          );

          await db.collection('users').updateOne(
            { email: userEmail },
            {
              $set: {
                hasActiveSubscription: true,
                subscriptionType: planId,
                subscriptionId: subscription.id,
                subscriptionStatus: subscription.status,
                subscriptionPurchasedAt: new Date(),
                isYearlySubscription: planId.includes('yearly'),
                updatedAt: new Date(),
              },
            },
            { upsert: true }
          );

          // Log subscription purchase
          await db.collection('purchases').insertOne({
            userEmail,
            itemId: planId,
            cost: 0, // Subscription cost handled by Stripe
            purchasedAt: new Date(),
            type: 'subscription',
            stripeSubscriptionId: subscription.id,
            stripeSessionId: session.id,
          });
        }
        break;
      }

      case 'invoice.payment_succeeded': {
        // Handle subscription renewal - simplified for now
        console.log('Invoice payment succeeded:', event.data.object.id);
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const userEmail = subscription.metadata?.userEmail;

        if (userEmail) {
          await db.collection('users').updateOne(
            { email: userEmail },
            {
              $set: {
                hasActiveSubscription: false,
                subscriptionStatus: 'canceled',
                subscriptionCanceledAt: new Date(),
                updatedAt: new Date(),
              },
            }
          );
        }
        break;
      }
    }

    return NextResponse.json(createSuccessResponse({ received: true }));
  } catch (error) {
    console.error('Error processing webhook:', error);
    handleServiceError(error, 'Error processing webhook');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Webhook processing failed'),
      { status: 500 }
    );
  }
}
