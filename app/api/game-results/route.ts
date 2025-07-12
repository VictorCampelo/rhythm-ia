import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { GameResultService } from "@/lib/services/game-result-service";
import { UserStatsService } from "@/lib/services/user-stats-service";
import { GameResult } from "@/lib/types/collections";
import { authOptions } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const gameData: Omit<GameResult, "id" | "userId" | "createdAt"> = await request.json();

    const savedResult = await GameResultService.saveGameResult({
      userId: session.user.id,
      ...gameData,
    });

    await UserStatsService.updateStats(session.user.id, savedResult);

    return NextResponse.json(savedResult);
  } catch (error) {
    console.error("Error saving game result:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "history";
    const limit = parseInt(searchParams.get("limit") || "5");
    const page = parseInt(searchParams.get("page") || "1");

    if (type === "best") {
      const results = await GameResultService.getUserBestScores(session.user.id);
      return NextResponse.json({ results, total: results.length });
    } else {
      const paginatedResults = await GameResultService.getUserGameHistory(
        session.user.id,
        limit,
        page
      );
      return NextResponse.json(paginatedResults);
    }
  } catch (error) {
    console.error("Error fetching game results:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
