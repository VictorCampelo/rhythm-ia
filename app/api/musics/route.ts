import { NextRequest, NextResponse } from "next/server";
import { MusicService } from "@/lib/services/music-service";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const includeUserStats = searchParams.get("includeUserStats") === "true";
    const includeSeasons = searchParams.get("includeSeasons") === "true";
    const limit = searchParams.get("limit");
    const period = searchParams.get("period");

    let musics;

    if (includeUserStats) {
      const session = await getServerSession(authOptions);
      const userId = session?.user?.id;

      if (!userId) {
        if (includeSeasons) {
          musics = await MusicService.getMusicWithSeasons();
        } else {
          musics = await MusicService.getAllMusic(limit, period);
        }
        
        const mockUserStats = {
          hasPlayed: false,
          bestScore: 0,
          bestAccuracy: 0,
          bestRank: null,
          totalPlays: 0,
          lastPlayed: null,
          difficultyStats: {
            easy: { hasPlayed: false, bestScore: 0, bestAccuracy: 0, bestRank: null, totalPlays: 0 },
            medium: { hasPlayed: false, bestScore: 0, bestAccuracy: 0, bestRank: null, totalPlays: 0 },
            hard: { hasPlayed: false, bestScore: 0, bestAccuracy: 0, bestRank: null, totalPlays: 0 }
          }
        };

        musics = musics.map(music => ({
          ...music,
          userStats: mockUserStats
        }));
      } else {
        if (includeSeasons) {
          musics = await MusicService.getAllMusicWithUserStatsAndSeasons(userId, limit, period);
        } else {
          musics = await MusicService.getAllMusicWithUserStats(userId, limit, period);
        }
      }
    } else if (includeSeasons) {
      musics = await MusicService.getMusicWithSeasons();
    } else {
      musics = await MusicService.getAllMusic(limit, period);
    }

    return NextResponse.json(musics);
  } catch (error) {
    console.error("Erro ao buscar músicas:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
