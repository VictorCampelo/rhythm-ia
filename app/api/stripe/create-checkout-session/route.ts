import { authOptions } from '@/lib/auth';
import { POINTS_PACKAGE_BY_ID } from '@/lib/constants/economy';
import { connectToDatabase } from '@/lib/database/connection';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { SubscriptionPlan } from '@/lib/types/collections';
import { handleServiceError } from '@/lib/utils/error-handler';
import { stripe } from '@/lib/utils/stripe-server';
import { getServerSession } from 'next-auth/next';
import { NextRequest, NextResponse } from 'next/server';

interface CheckoutSessionRequest {
  type: 'points' | 'subscription';
  amount?: number;
  packageId?: string;
  planId?: string;
  stripePriceId?: string;
  interval?: string;
}

const validateStripePriceId = (value: unknown): value is string => {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    /^price_[A-Za-z0-9]+$/.test(value)
  );
};

export async function POST(request: NextRequest) {
  try {
    // Validate Stripe configuration
    if (!process.env.STRIPE_SECRET_KEY) {
      console.error('STRIPE_SECRET_KEY is not configured');
      return NextResponse.json(
        createErrorResponse(
          'SERVICE_UNAVAILABLE',
          'Payment processing is not available'
        ),
        { status: 503 }
      );
    }

    // Validate user session
    const session = await getServerSession(authOptions);
    if (!session?.user?.email || !session.user.id) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Authentication required'),
        { status: 401 }
      );
    }

    // Parse and validate request body
    let requestData: CheckoutSessionRequest;
    try {
      requestData = await request.json();
    } catch {
      return NextResponse.json(
        createErrorResponse('BAD_REQUEST', 'Invalid JSON in request body'),
        { status: 400 }
      );
    }

    const { type, amount, packageId, planId, stripePriceId, interval } =
      requestData;

    if (!type || !['points', 'subscription'].includes(type)) {
      return NextResponse.json(
        createErrorResponse('BAD_REQUEST', 'Invalid or missing type field'),
        { status: 400 }
      );
    }

    // Create checkout session based on type
    let checkoutSession;

    if (type === 'points') {
      checkoutSession = await createPointsCheckoutSession({
        packageId,
        amount,
        userId: session.user.id,
        userEmail: session.user.email,
      });
    } else if (type === 'subscription') {
      checkoutSession = await createSubscriptionCheckoutSession({
        planId,
        stripePriceId,
        amount,
        interval,
        userId: session.user.id,
        userEmail: session.user.email,
      });
    }

    if (!checkoutSession) {
      return NextResponse.json(
        createErrorResponse(
          'INTERNAL_ERROR',
          'Failed to create checkout session'
        ),
        { status: 500 }
      );
    }

    return NextResponse.json(
      createSuccessResponse({
        sessionId: checkoutSession.id,
        url: checkoutSession.url,
      })
    );
  } catch (error) {
    console.error('Checkout session creation error:', error);
    handleServiceError(error, 'Error creating checkout session');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Internal server error'),
      { status: 500 }
    );
  }
}

async function createPointsCheckoutSession({
  packageId,
  amount,
  userId,
  userEmail,
}: {
  packageId?: string;
  amount?: number;
  userId: string;
  userEmail: string;
}) {
  const pkg = packageId ? POINTS_PACKAGE_BY_ID[packageId] : null;
  const priceCents = pkg ? pkg.price : Number(amount);
  const pointsToGive = pkg ? pkg.points : Math.round(Number(amount || 0) / 10);

  if (!pkg && (!amount || amount <= 0)) {
    throw new Error('Missing or invalid amount for points purchase');
  }

  if (priceCents <= 0 || pointsToGive <= 0) {
    throw new Error('Invalid price or points calculation');
  }

  return await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: `${pointsToGive} Points`,
            description: 'Rhyffy Game Points',
            images: [`${process.env.NEXTAUTH_URL}/placeholder-logo.png`],
          },
          unit_amount: priceCents,
        },
        quantity: 1,
      },
    ],
    mode: 'payment',
    success_url: `${process.env.NEXTAUTH_URL}/store/points?success=true&type=points&amount=${pointsToGive}`,
    cancel_url: `${process.env.NEXTAUTH_URL}/store/points?canceled=true`,
    metadata: {
      userId,
      userEmail,
      type: 'points',
      amount: pointsToGive.toString(),
      packageId: packageId || '',
    },
  });
}

async function createSubscriptionCheckoutSession({
  planId,
  stripePriceId,
  amount,
  interval,
  userId,
  userEmail,
}: {
  planId?: string;
  stripePriceId?: string;
  amount?: number;
  interval?: string;
  userId: string;
  userEmail: string;
}) {
  if (!planId || !stripePriceId || !amount || !interval) {
    throw new Error('Missing required fields for subscription');
  }

  if (!validateStripePriceId(stripePriceId)) {
    throw new Error('Invalid Stripe Price ID format');
  }

  // Validate subscription plan from database
  const { db } = await connectToDatabase();
  const plansCollection = db.collection<SubscriptionPlan>('subscriptionPlans');

  const plan = await plansCollection.findOne({
    id: planId,
    isActive: true,
  });

  if (!plan) {
    throw new Error('Invalid or inactive subscription plan');
  }

  // Validate price and interval match
  if (plan.price !== amount) {
    throw new Error('Price mismatch detected');
  }

  if (plan.interval !== interval) {
    throw new Error('Interval mismatch detected');
  }

  if (plan.stripePriceId !== stripePriceId) {
    throw new Error('Stripe Price ID mismatch detected');
  }

  return await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [
      {
        price: stripePriceId,
        quantity: 1,
      },
    ],
    mode: 'subscription',
    success_url: `${process.env.NEXTAUTH_URL}/store/subscription?success=true&type=subscription&plan=${planId}`,
    cancel_url: `${process.env.NEXTAUTH_URL}/store/subscription?canceled=true`,
    subscription_data: {
      metadata: {
        userId,
        userEmail,
        planId,
        stripePriceId,
      },
    },
    metadata: {
      userId,
      userEmail,
      type: 'subscription',
      planId,
      stripePriceId,
    },
  });
}
