import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { AchievementService } from "@/lib/services/achievement-service"
import { authOptions } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const [userAchievements, userPoints] = await Promise.all([
      AchievementService.getUserAchievements(session.user.id),
      AchievementService.getUserPoints(session.user.id)
    ])

    return NextResponse.json({
      achievements: userAchievements,
      points: userPoints
    })
  } catch (error) {
    console.error("Error fetching user achievements:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
