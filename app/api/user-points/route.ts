import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { getUserStats, getUserPremiumFeatures, getUserPoints } from '@/lib/services/user-service'
import { getSubscriptionStatus } from '@/lib/services/store-service'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const [stats, premiumFeatures, subscriptionStatus, userPoints] = await Promise.all([
      getUserStats(session.user.email || ''),
      getUserPremiumFeatures(session.user.email || ''),
      getSubscriptionStatus(session.user.email || ''),
      getUserPoints(session.user.id)
    ])
    
    return NextResponse.json({
      points: userPoints?.totalPoints || 0,
      premiumFeatures: premiumFeatures || [],
      ...subscriptionStatus
    })
  } catch (error) {
    console.error('Error fetching user points:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}