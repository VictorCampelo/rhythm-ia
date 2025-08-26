import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { stripe } from '@/lib/stripe-server';
import { connectToDatabase } from '@/lib/database/connection';
import { SubscriptionPlan } from '@/lib/types/collections';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { type, amount, planId, stripePriceId, interval } = await request.json();

    if (!type || !amount) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    let checkoutSession;

    if (type === 'points') {
      // Points purchase - calculate points based on price
      const pointsToGive = Math.round(amount / 10); // 10 cents per point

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
              unit_amount: amount, // Amount is already in cents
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
      // Validate subscription plan from database
      if (!planId) {
        return NextResponse.json(
          { error: 'Plan ID is required for subscription' },
          { status: 400 }
        );
      }

      const { db } = await connectToDatabase();
      const plansCollection = db.collection<SubscriptionPlan>('subscriptionPlans');
      
      const plan = await plansCollection.findOne({ 
        id: planId, 
        isActive: true 
      });

      if (!plan) {
        return NextResponse.json(
          { error: 'Invalid or inactive subscription plan' },
          { status: 400 }
        );
      }

      // Validate price matches
      if (plan.price !== amount) {
        return NextResponse.json(
          { error: 'Price mismatch detected' },
          { status: 400 }
        );
      }

      // Validate interval matches
      if (plan.interval !== interval) {
        return NextResponse.json(
          { error: 'Interval mismatch detected' },
          { status: 400 }
        );
      }

      checkoutSession = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: stripePriceId ? [
          {
            price: stripePriceId,
            quantity: 1,
          },
        ] : [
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
      return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
    }

    return NextResponse.json({ sessionId: checkoutSession.id });
  } catch (error) {
    console.error('Error creating checkout session:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
