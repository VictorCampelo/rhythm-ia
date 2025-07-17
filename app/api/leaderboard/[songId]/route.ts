import { NextRequest, NextResponse } from "next/server";
import {
  GameResultService,
  LeaderboardFilters,
} from "@/lib/services/game-result-service";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ songId: string }> }
) {
  try {
    const { songId } = await params;
    const { searchParams } = new URL(request.url);
    const filters: LeaderboardFilters = {
      period:
        (searchParams.get("period") as LeaderboardFilters["period"]) ||
        "all_time",
      platform:
        (searchParams.get("platform") as LeaderboardFilters["platform"]) ||
        "all",
      page: parseInt(searchParams.get("page") || "1"),
      limit: parseInt(searchParams.get("limit") || "10"),
    };

    const leaderboard = await GameResultService.getLeaderboardForSong(
      songId,
      filters
    );

    return NextResponse.json(leaderboard);
  } catch (error) {
    console.error(`Error fetching leaderboard for song:`, error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
