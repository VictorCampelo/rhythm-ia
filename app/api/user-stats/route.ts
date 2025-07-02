import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { UserStatsService } from "@/app/lib/services/user-stats-service";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const stats = await UserStatsService.getUserStats(session.user.email);
    if (!stats) {
      return NextResponse.json({ error: "No stats found for user" }, { status: 404 });
    }

    return NextResponse.json(stats);
  } catch (error) {
    console.error("Error fetching user stats:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
