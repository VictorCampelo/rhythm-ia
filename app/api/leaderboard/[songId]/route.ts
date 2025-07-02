import { NextRequest, NextResponse } from "next/server";
import {
  GameResultService,
  LeaderboardFilters,
} from "@/app/lib/services/game-result-service";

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
    };

    if (!songId) {
      return NextResponse.json(
        { error: "Song ID is required" },
        { status: 400 }
      );
    }

    const leaderboard = await GameResultService.getLeaderboardForSong(
      songId,
      filters
    );
    return NextResponse.json(leaderboard);
  } catch (error) {
    console.error("Error fetching song leaderboard:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
