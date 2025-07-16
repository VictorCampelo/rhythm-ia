import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { DailyChallengeService } from "@/lib/services/daily-challenge-service"
import { authOptions } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const todayChallenge = await DailyChallengeService.getTodayChallenge()
    const userChallenge = await DailyChallengeService.getUserDailyChallenge(session.user.id)

    if (todayChallenge && !userChallenge) {
      await DailyChallengeService.createUserDailyChallenge(session.user.id, todayChallenge)
    }

    const currentChallenge = userChallenge || (todayChallenge ? {
      userId: session.user.id,
      challengeId: todayChallenge.id,
      challenge: todayChallenge,
      progress: 0,
      isCompleted: false,
      createdAt: new Date(),
      updatedAt: new Date()
    } : null)

    return NextResponse.json({
      todayChallenge,
      userChallenge: currentChallenge
    })
  } catch (error) {
    console.error("Error fetching daily challenges:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
