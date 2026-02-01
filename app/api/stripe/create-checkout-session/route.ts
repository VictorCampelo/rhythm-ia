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

const isLikelyStripePriceId = (
  value: unknown,
  planId: unknown
): value is string => {
  if (typeof value !== 'string' || value.length === 0) return false;
  if (!/^price_[A-Za-z0-9]+$/.test(value)) return false;
  if (typeof planId === 'string' && value === `price_${planId}`) return false;
  return true;
};

export async function POST(request: NextRequest) {
  try {
    // Check if Stripe is properly configured
    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json(
        createErrorResponse(
          'SERVICE_UNAVAILABLE',
          'Payment processing is not available'
        ),
        { status: 503 }
      );
    }

    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Unauthorized'),
        { status: 401 }
      );
    }

    const { type, amount, packageId, planId, stripePriceId, interval } =
      await request.json();

    if (!type) {
      return NextResponse.json(
        createErrorResponse('BAD_REQUEST', 'Missing required fields'),
        { status: 400 }
      );
    }

    let checkoutSession;

    if (type === 'points') {
      const pkg = packageId ? POINTS_PACKAGE_BY_ID[packageId] : null;
      const priceCents = pkg ? pkg.price : Number(amount);
      const pointsToGive = pkg ? pkg.points : Math.round(Number(amount) / 10);

      if (!pkg && (amount == null || amount === '')) {
        return NextResponse.json(
          createErrorResponse(
            'BAD_REQUEST',
            'Missing amount or packageId for points purchase'
          ),
          { status: 400 }
        );
      }

      checkoutSession = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'brl',
              product_data: {
                name: `${pointsToGive} Points`,
                description: 'Rhyffy Game Points',
                images: ['https://rhyffy.com/placeholder-logo.png'],
              },
              unit_amount: priceCents,
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        success_url: `${process.env.NEXTAUTH_URL}/store?success=true&type=points&amount=${pointsToGive}`,
        cancel_url: `${process.env.NEXTAUTH_URL}/store?canceled=true`,
        metadata: {
          userId: session.user.id || '',
          userEmail: session.user.email,
          type: 'points',
          amount: pointsToGive.toString(),
        },
      });
    } else if (type === 'subscription') {
      if (amount == null || amount === '') {
        return NextResponse.json(
          createErrorResponse('BAD_REQUEST', 'Missing required fields'),
          { status: 400 }
        );
      }
      // Validate subscription plan from database
      if (!planId) {
        return NextResponse.json(
          createErrorResponse(
            'BAD_REQUEST',
            'Plan ID is required for subscription'
          ),
          { status: 400 }
        );
      }

      const { db } = await connectToDatabase();
      const plansCollection =
        db.collection<SubscriptionPlan>('subscriptionPlans');

      const plan = await plansCollection.findOne({
        id: planId,
        isActive: true,
      });

      if (!plan) {
        return NextResponse.json(
          createErrorResponse(
            'BAD_REQUEST',
            'Invalid or inactive subscription plan'
          ),
          { status: 400 }
        );
      }

      // Validate price matches
      if (plan.price !== amount) {
        return NextResponse.json(
          createErrorResponse('BAD_REQUEST', 'Price mismatch detected'),
          { status: 400 }
        );
      }

      // Validate interval matches
      if (plan.interval !== interval) {
        return NextResponse.json(
          createErrorResponse('BAD_REQUEST', 'Interval mismatch detected'),
          { status: 400 }
        );
      }

      const shouldUseStripePriceId = isLikelyStripePriceId(
        stripePriceId,
        planId
      );

      checkoutSession = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: shouldUseStripePriceId
          ? [
              {
                price: stripePriceId,
                quantity: 1,
              },
            ]
          : [
              {
                price_data: {
                  currency: 'brl',
                  product_data: {
                    name: plan.name,
                    description: plan.description,
                    images: ['https://rhyffy.com/Rhyffy.png'],
                  },
                  unit_amount: plan.price,
                  recurring: {
                    interval: plan.interval === 'yearly' ? 'year' : 'month',
                  },
                },
                quantity: 1,
              },
            ],
        mode: 'subscription',
        success_url: `${process.env.NEXTAUTH_URL}/store?success=true&type=subscription&plan=${planId}`,
        cancel_url: `${process.env.NEXTAUTH_URL}/store?canceled=true`,
        metadata: {
          userId: session.user.id || '',
          userEmail: session.user.email,
          type: 'subscription',
          planId: planId,
          stripePriceId: stripePriceId || '',
        },
      });
    } else {
      return NextResponse.json(
        createErrorResponse('BAD_REQUEST', 'Invalid type'),
        { status: 400 }
      );
    }

    return NextResponse.json(
      createSuccessResponse({ sessionId: checkoutSession.id })
    );
  } catch (error) {
    handleServiceError(error, 'Error creating checkout session');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Internal server error'),
      { status: 500 }
    );
  }
}
