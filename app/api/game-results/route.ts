import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { GameResultService } from "@/lib/services/game-result-service";
import { UserStatsService } from "@/lib/services/user-stats-service";
import { GameResult } from "@/lib/types/auth";
import { MusicService } from "@/lib/services/music-service";
import { getGameChallengesCollection } from "@/lib/database/collections";
import { validateGameResult } from "@/lib/game-processing/server-validator";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const gameData: Omit<GameResult, "id" | "userId" | "createdAt"> = body;

    if (!gameData.songId.startsWith("uploaded-")) {
      const music = await MusicService.getMusicById(gameData.songId);
      if (!music || !music.jsonUrl) {
        return NextResponse.json(
          { error: "Invalid song data" },
          { status: 400 },
        );
      }

      try {
        const challenges = await getGameChallengesCollection();
        const challenge = await challenges.findOne({
          token: gameData.challengeToken,
          userId: session.user.email,
          songId: gameData.songId,
          used: false,
        });

        if (!challenge) {
          return NextResponse.json(
            { error: "Invalid or expired challenge token." },
            { status: 400 }
          );
        }

        const requestUrl = new URL(request.url);
        const baseUrl = `${requestUrl.protocol}//${requestUrl.host}`;
        const fullJsonUrl = new URL(music.jsonUrl, baseUrl).toString();

        const response = await fetch(fullJsonUrl);

        if (!response.ok) {
          console.error(
            `Failed to fetch note data for validation from ${fullJsonUrl}. Status: ${response.status}`
          );
          return NextResponse.json(
            { error: "Could not retrieve song data for validation" },
            { status: 500 }
          );
        }

        const noteData = await response.json();

        if (!Array.isArray(noteData)) {
          return NextResponse.json(
            { error: "Invalid note data format" },
            { status: 400 }
          );
        }

        if (!validateGameResult(gameData, noteData, challenge.token)) {
          return NextResponse.json(
            { error: "Game result validation failed." },
            { status: 400 }
          );
        }

        await challenges.updateOne(
          { _id: challenge._id },
          { $set: { used: true } }
        );
      } catch (e) {
        console.error(`Could not validate song ${gameData.songId}`, e);
        return NextResponse.json(
          { error: "Could not validate game result" },
          { status: 500 },
        );
      }
    }

    const savedResult = await GameResultService.saveGameResult({
      userId: session.user.email,
      ...gameData,
    });

    await UserStatsService.updateStats(session.user.email, savedResult);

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
