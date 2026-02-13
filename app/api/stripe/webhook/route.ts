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

interface WebhookProcessingResult {
  success: boolean;
  message: string;
  processed?: boolean;
}

// Extended Invoice interface to include subscription property
interface StripeInvoiceWithSubscription extends Stripe.Invoice {
  subscription?: string | Stripe.Subscription | null;
}

interface StripeSubscriptionWithPeriod {
  current_period_end: number;
  id: string;
  status: string;
  metadata?: Record<string, string>;
}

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
    console.error('Missing Stripe signature in webhook request');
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
    console.error('Webhook signature verification failed:', err);
    handleServiceError(err, 'Webhook signature verification failed');
    return NextResponse.json(
      createErrorResponse('BAD_REQUEST', 'Invalid signature'),
      { status: 400 }
    );
  }

  try {
    const client = await clientPromise;
    const db = client.db();

    // Check for idempotency - prevent duplicate processing
    const existingEvent = await db.collection('webhook_events').findOne({
      stripeEventId: event.id,
    });

    if (existingEvent) {
      console.log(`Webhook event ${event.id} already processed, skipping`);
      return NextResponse.json(
        createSuccessResponse({
          received: true,
          processed: false,
          message: 'Event already processed',
        })
      );
    }

    let result: WebhookProcessingResult;

    switch (event.type) {
      case 'checkout.session.completed':
        result = await handleCheckoutSessionCompleted(event, db);
        break;
      case 'invoice.payment_succeeded':
        result = await handleInvoicePaymentSucceeded(event, db);
        break;
      case 'customer.subscription.deleted':
        result = await handleSubscriptionDeleted(event, db);
        break;
      default:
        console.log(`Unhandled webhook event type: ${event.type}`);
        result = {
          success: true,
          message: `Unhandled event type: ${event.type}`,
        };
    }

    // Record the event as processed
    await db.collection('webhook_events').insertOne({
      stripeEventId: event.id,
      eventType: event.type,
      processedAt: new Date(),
      success: result.success,
      message: result.message,
    });

    if (!result.success) {
      console.error(
        `Webhook processing failed for event ${event.id}:`,
        result.message
      );
      return NextResponse.json(
        createErrorResponse('INTERNAL_ERROR', result.message),
        { status: 500 }
      );
    }

    return NextResponse.json(
      createSuccessResponse({
        received: true,
        processed: true,
        message: result.message,
      })
    );
  } catch (error) {
    console.error('Error processing webhook:', error);
    handleServiceError(error, 'Error processing webhook');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Webhook processing failed'),
      { status: 500 }
    );
  }
}

async function handleCheckoutSessionCompleted(
  event: Stripe.Event,
  db: any
): Promise<WebhookProcessingResult> {
  const session = event.data.object as Stripe.Checkout.Session;
  const { type, userId, userEmail, amount, planId, packageId } =
    session.metadata || {};

  console.log('Processing checkout session:', {
    sessionId: session.id,
    type,
    userEmail,
    planId,
    subscriptionId: session.subscription,
  });

  if (!userId || !userEmail) {
    return {
      success: false,
      message: 'Missing user information in session metadata',
    };
  }

  if (type === 'points') {
    if (!amount) {
      return { success: false, message: 'Missing amount for points purchase' };
    }

    const pointsToAdd = parseInt(amount);
    if (isNaN(pointsToAdd) || pointsToAdd <= 0) {
      return { success: false, message: 'Invalid points amount' };
    }

    // Add points to user account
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
      packageId: packageId || null,
    });

    console.log(`Successfully added ${pointsToAdd} points to ${userEmail}`);
    return {
      success: true,
      message: `Added ${pointsToAdd} points to user ${userEmail}`,
    };
  }

  if (type === 'subscription') {
    if (!planId) {
      return { success: false, message: 'Missing plan ID for subscription' };
    }

    // For subscriptions, we need to wait for the subscription to be created
    // The subscription ID might not be available immediately in checkout.session.completed
    // We'll retrieve it from the session or wait for invoice.payment_succeeded
    const subscriptionId = session.subscription as string | null;

    if (!subscriptionId) {
      console.log(
        `Subscription ID not yet available in session ${session.id}, will be processed by invoice.payment_succeeded`
      );
      // Store the session info for later processing
      await db.collection('pending_subscriptions').insertOne({
        sessionId: session.id,
        userEmail,
        userId,
        planId,
        createdAt: new Date(),
      });
      return {
        success: true,
        message: 'Subscription pending, will be activated on payment',
      };
    }

    // Handle subscription activation
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    const expiresAt = new Date(
      (subscription as unknown as StripeSubscriptionWithPeriod)
        .current_period_end * 1000
    );

    console.log(`Activating subscription ${subscriptionId} for ${userEmail}`);

    await db.collection('users').updateOne(
      { email: userEmail },
      {
        $set: {
          hasActiveSubscription: true,
          subscriptionType: planId,
          subscriptionId: subscription.id,
          subscriptionStatus: subscription.status,
          subscriptionPurchasedAt: new Date(),
          subscriptionExpiresAt: expiresAt,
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
      cost: 0,
      purchasedAt: new Date(),
      type: 'subscription',
      stripeSubscriptionId: subscription.id,
      stripeSessionId: session.id,
    });

    return {
      success: true,
      message: `Activated subscription ${planId} for user ${userEmail}`,
    };
  }

  return { success: false, message: `Unknown checkout session type: ${type}` };
}

async function handleInvoicePaymentSucceeded(
  event: Stripe.Event,
  db: any
): Promise<WebhookProcessingResult> {
  const invoice = event.data.object as StripeInvoiceWithSubscription;

  // Check if invoice is related to a subscription
  const subscriptionId = invoice.subscription as string | null;
  if (!subscriptionId) {
    return {
      success: true,
      message: 'Invoice not related to subscription, skipping',
    };
  }

  console.log(`Processing invoice payment for subscription ${subscriptionId}`);

  // Get subscription details
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);

  const customerEmail = subscription.metadata?.userEmail;
  const planId = subscription.metadata?.planId;
  const userId = subscription.metadata?.userId;

  if (!customerEmail) {
    return {
      success: false,
      message: 'No user email found in subscription metadata',
    };
  }

  console.log(
    `Activating subscription for ${customerEmail}, planId: ${planId}`
  );

  // Check if this is the first payment (initial subscription)
  const existingUser = await db
    .collection('users')
    .findOne({ email: customerEmail });

  if (!existingUser?.hasActiveSubscription) {
    // First payment - activate subscription
    const expiresAt = new Date(
      (subscription as unknown as StripeSubscriptionWithPeriod)
        .current_period_end * 1000
    );

    await db.collection('users').updateOne(
      { email: customerEmail },
      {
        $set: {
          hasActiveSubscription: true,
          subscriptionType: planId || 'unknown',
          subscriptionId: subscription.id,
          subscriptionStatus: subscription.status,
          subscriptionPurchasedAt: new Date(),
          subscriptionExpiresAt: expiresAt,
          isYearlySubscription: planId?.includes('yearly') || false,
          updatedAt: new Date(),
        },
      },
      { upsert: true }
    );

    // Log subscription purchase
    await db.collection('purchases').insertOne({
      userEmail: customerEmail,
      userId: userId || null,
      itemId: planId || 'unknown',
      cost: invoice.amount_paid || 0,
      purchasedAt: new Date(),
      type: 'subscription',
      stripeSubscriptionId: subscription.id,
      stripeInvoiceId: invoice.id,
      isInitialPayment: true,
    });

    console.log(`Subscription activated for ${customerEmail}`);
  } else {
    // Renewal payment - just update the renewal date
    const expiresAt = new Date(
      (subscription as unknown as StripeSubscriptionWithPeriod)
        .current_period_end * 1000
    );

    await db.collection('users').updateOne(
      { email: customerEmail },
      {
        $set: {
          subscriptionStatus: subscription.status,
          subscriptionExpiresAt: expiresAt,
          subscriptionRenewedAt: new Date(),
          updatedAt: new Date(),
        },
      }
    );

    console.log(`Subscription renewed for ${customerEmail}`);
  }

  // Log renewal/payment
  await db.collection('subscription_renewals').insertOne({
    userEmail: customerEmail,
    userId: userId || null,
    subscriptionId: subscription.id,
    invoiceId: invoice.id,
    amount: invoice.amount_paid || 0,
    renewedAt: new Date(),
  });

  return {
    success: true,
    message: `Processed subscription payment for ${customerEmail}`,
  };
}

async function handleSubscriptionDeleted(
  event: Stripe.Event,
  db: any
): Promise<WebhookProcessingResult> {
  const subscription = event.data.object as Stripe.Subscription;
  const userEmail = subscription.metadata?.userEmail;

  if (!userEmail) {
    return {
      success: false,
      message: 'No user email found in subscription metadata',
    };
  }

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

  return {
    success: true,
    message: `Canceled subscription for user ${userEmail}`,
  };
}
