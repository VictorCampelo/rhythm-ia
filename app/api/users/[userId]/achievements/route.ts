import { NextRequest, NextResponse } from "next/server";
import { AchievementService } from "@/lib/services/achievement-service";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params;
    const [userAchievements, userPoints] = await Promise.all([
      AchievementService.getUserAchievements(decodeURIComponent(userId)),
      AchievementService.getUserPoints(decodeURIComponent(userId)),
    ]);

    return NextResponse.json({
      achievements: userAchievements,
      points: userPoints,
    });
  } catch (error) {
    console.error("Error fetching user achievements:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
