import { NextRequest, NextResponse } from "next/server"
import { AchievementService } from "@/lib/services/achievement-service"

export async function GET(request: NextRequest) {
  try {
    const achievements = await AchievementService.getAllAchievements()
    return NextResponse.json(achievements)
  } catch (error) {
    console.error("Error fetching achievements:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
