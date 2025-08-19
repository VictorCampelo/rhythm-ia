import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import clientPromise from '@/lib/database/mongodb'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const client = await clientPromise
    const db = client.db()

    // Get user data directly
    const user = await db.collection('users').findOne({ email: session.user.email })
    
    // Get user points
    const userPoints = await db.collection('userPoints').findOne({ userId: session.user.id })
    
    // Get purchases
    const purchases = await db.collection('purchases').find({ userEmail: session.user.email }).toArray()

    return NextResponse.json({
      user: {
        email: user?.email,
        hasActiveSubscription: user?.hasActiveSubscription,
        subscriptionType: user?.subscriptionType,
        subscriptionStatus: user?.subscriptionStatus,
        isYearlySubscription: user?.isYearlySubscription,
        subscriptionPurchasedAt: user?.subscriptionPurchasedAt,
        updatedAt: user?.updatedAt
      },
      userPoints: {
        userId: userPoints?.userId,
        totalPoints: userPoints?.totalPoints
      },
      purchases: purchases.map(p => ({
        itemId: p.itemId,
        type: p.type,
        purchasedAt: p.purchasedAt,
        stripeSubscriptionId: p.stripeSubscriptionId
      }))
    })
  } catch (error) {
    console.error('Error in debug route:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
