import { NextRequest, NextResponse } from "next/server";
import { GameResultService } from "@/lib/services/game-result-service";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string; songId: string }> }
) {
  try {
    const { userId, songId } = await params;

    const results = await GameResultService.getUserSongStats(
      decodeURIComponent(userId),
      decodeURIComponent(songId)
    );

    return NextResponse.json(results);
  } catch (error) {
    console.error("Error fetching user song stats:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
