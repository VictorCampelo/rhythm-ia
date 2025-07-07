import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { GameResultService } from "@/lib/services/game-result-service";
import { UserStatsService } from "@/lib/services/user-stats-service";
import { GameResult } from "@/lib/types/auth";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const gameData: Omit<GameResult, 'id' | 'userId' | 'createdAt'> = body;

    const savedResult = await GameResultService.saveGameResult({
      userId: session.user.email,
      ...gameData
    });

    await UserStatsService.updateStats(session.user.email, savedResult);

    return NextResponse.json(savedResult);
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
    const limit = parseInt(searchParams.get("limit") || "5");
    const page = parseInt(searchParams.get("page") || "1");

    if (type === "best") {
      const results = await GameResultService.getUserBestScores(
        session.user.email
      );
      return NextResponse.json({ results, total: results.length });
    } else {
      const paginatedResults = await GameResultService.getUserGameHistory(
        session.user.email,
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
