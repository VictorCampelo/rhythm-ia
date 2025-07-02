import { NextRequest, NextResponse } from "next/server";
import { GameResultService } from "@/app/lib/services/game-result-service";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "20");

    const results = await GameResultService.getCommunityFeed(limit);

    return NextResponse.json(results);
  } catch (error) {
    console.error("Error fetching community feed:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
