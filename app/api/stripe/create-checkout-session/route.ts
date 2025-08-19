import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { stripe } from '@/lib/stripe-server'
import { getUserStats, getUserPremiumFeatures, getUserPoints } from '@/lib/services/user-service'
import { getSubscriptionStatus } from '@/lib/services/store-service'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { type, amount, planId } = await request.json()

    if (!type || !amount) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    let checkoutSession

    if (type === 'points') {
      // Points purchase - calculate points based on price
      const pointsToGive = Math.round(amount / 10) // 10 cents per point
      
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
      })
    } else if (type === 'subscription') {
      // Subscription
      const planNames = {
        'premium_monthly': 'Premium Monthly',
        'premium_yearly': 'Premium Yearly',
        'premium_plus_monthly': 'Premium Plus Monthly',
        'premium_plus_yearly': 'Premium Plus Yearly',
      }

      const planName = planNames[planId as keyof typeof planNames] || 'Premium Plan'
      
      checkoutSession = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'brl',
              product_data: {
                name: planName,
                description: 'Rhyffy Premium Subscription',
                images: ['https://rhyffy.com/placeholder-logo.png'],
              },
              unit_amount: amount, // Amount is already in cents
              recurring: {
                interval: planId.includes('yearly') ? 'year' : 'month',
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
        },
      })
    } else {
      return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
    }

    return NextResponse.json({ sessionId: checkoutSession.id })
  } catch (error) {
    console.error('Error creating checkout session:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
