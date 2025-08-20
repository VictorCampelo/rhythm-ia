import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { SeasonService } from '@/lib/services/season-service';
import { MusicService } from '@/lib/services/music-service';
import { GameResultService } from '@/lib/services/game-result-service';
import { authOptions } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ seasonId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;
    const { seasonId } = await params;

    const season = await SeasonService.getSeasonById(seasonId);
    if (!season) {
      return NextResponse.json(
        { error: 'Temporada não encontrada' },
        { status: 404 }
      );
    }

    const seasonMusics = await MusicService.getMusicBySeason(seasonId);

    let userStats = null;
    if (userId) {
      const userResults = await GameResultService.getUserGameHistory(
        userId,
        1000,
        1
      );
      const seasonResults = userResults.results.filter(result =>
        seasonMusics.some(music => music.songId === result.songId)
      );

      const completedSongs = new Set(
        seasonResults.map(result => result.songId)
      );
      const progress = Math.round(
        (completedSongs.size / seasonMusics.length) * 100
      );

      userStats = {
        completedSongs: completedSongs.size,
        totalSongs: seasonMusics.length,
        progress,
        results: seasonResults,
      };
    }

    const seasonData = {
      ...season,
      musics: seasonMusics,
      userStats,
    };

    return NextResponse.json(seasonData);
  } catch (error) {
    console.error('Erro ao buscar dados da temporada:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
