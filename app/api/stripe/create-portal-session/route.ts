import { authOptions } from '@/lib/auth';
import { getSubscriptionStatus } from '@/lib/services/store-service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/types/api-response';
import { handleServiceError } from '@/lib/utils/error-handler';
import { stripe } from '@/lib/utils/stripe-server';
import { getServerSession } from 'next-auth/next';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(_request: NextRequest) {
  try {
    console.log('Portal session creation started');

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
    console.log('Session retrieved:', {
      hasSession: !!session,
      userId: session?.user?.id,
      email: session?.user?.email,
    });

    if (!session?.user?.email || !session.user.id) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Authentication required'),
        { status: 401 }
      );
    }

    // Get user subscription info to validate they have an active subscription
    console.log('Getting subscription status for validation');
    const subscriptionStatus = await getSubscriptionStatus(
      session.user.email || ''
    );
    console.log('Subscription status:', subscriptionStatus);

    if (!subscriptionStatus?.hasActiveSubscription) {
      return NextResponse.json(
        createErrorResponse('FORBIDDEN', 'No active subscription found'),
        { status: 403 }
      );
    }

    // Get customer ID from Stripe using the user's email
    console.log('Searching for Stripe customer by email:', session.user.email);
    const customers = await stripe.customers.list({
      email: session.user.email,
      limit: 1,
    });
    console.log('Stripe customers found:', customers.data.length);

    if (!customers.data.length) {
      return NextResponse.json(
        createErrorResponse('NOT_FOUND', 'Customer not found in Stripe'),
        { status: 404 }
      );
    }

    const customer = customers.data[0];
    console.log('Found customer:', { id: customer.id, email: customer.email });

    // Create billing portal session
    console.log('Creating billing portal session for customer:', customer.id);
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: customer.id,
      return_url: `${process.env.NEXTAUTH_URL}/profile`,
    });
    console.log('Portal session created successfully:', {
      url: portalSession.url,
    });

    return NextResponse.json(
      createSuccessResponse({
        url: portalSession.url,
      })
    );
  } catch (error) {
    console.error('Billing portal session creation error:', error);
    handleServiceError(error, 'Error creating billing portal session');
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'Internal server error'),
      { status: 500 }
    );
  }
}
