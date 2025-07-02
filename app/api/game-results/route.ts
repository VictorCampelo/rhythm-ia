import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { GameResultService } from "@/lib/services/game-result-service";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      songId,
      songName,
      score,
      accuracy,
      maxCombo,
      perfectHits,
      goodHits,
      missedHits,
      duration,
      difficulty,
      platform,
      screenResolution,
      viewportSize,
      userAgent,
      deviceType,
      playedAt
    } = body;

    const result = await GameResultService.saveGameResult({
      userId: session.user.email,
      songId,
      songName,
      score,
      accuracy,
      maxCombo,
      perfectHits,
      goodHits,
      missedHits,
      duration,
      difficulty,
      platform: platform || 'web',
      screenResolution: screenResolution || 'unknown',
      viewportSize: viewportSize || 'unknown',
      userAgent: userAgent || 'unknown',
      deviceType: deviceType || 'Desktop',
      playedAt: playedAt ? new Date(playedAt) : new Date(),
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error saving game result:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "history";
    const limit = parseInt(searchParams.get("limit") || "50");

    let results;
    if (type === "best") {
      results = await GameResultService.getUserBestScores(session.user.email);
    } else {
      results = await GameResultService.getUserGameHistory(
        session.user.email,
        limit
      );
    }

    return NextResponse.json(results);
  } catch (error) {
    console.error("Error fetching game results:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
