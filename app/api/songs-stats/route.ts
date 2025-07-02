import { NextRequest, NextResponse } from "next/server";
import { GameResultService } from "@/app/lib/services/game-result-service";

export async function GET(request: NextRequest) {
  try {
    const stats = await GameResultService.getSongsStats();
    return NextResponse.json(stats);
  } catch (error) {
    console.error("Error fetching songs stats:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
