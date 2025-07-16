import { NextRequest, NextResponse } from 'next/server'
import { AchievementService } from '@/lib/services/achievement-service'

export async function GET(
  request: NextRequest,
  { params }: { params: { userId: string } },
) {
  try {
    const userId = decodeURIComponent(params.userId)
    const [userAchievements, userPoints] = await Promise.all([
      AchievementService.getUserAchievements(userId),
      AchievementService.getUserPoints(userId)
    ])

    return NextResponse.json({
      achievements: userAchievements,
      points: userPoints
    })
  } catch (error) {
    console.error('Error fetching user achievements:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}
