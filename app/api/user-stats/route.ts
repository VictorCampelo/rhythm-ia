import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { UserStatsService } from "@/lib/services/user-stats-service";
import { authOptions } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const stats = await UserStatsService.getStats(session.user.id);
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
