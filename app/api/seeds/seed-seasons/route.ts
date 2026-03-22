import { NextResponse } from 'next/server';
import { SeasonService } from '@/lib/services/season-service';
import { withSeedAuth, withSecurity } from '@/lib/utils/api-utils';

export const POST = withSecurity(
  withSeedAuth(async () => {
    try {
      const seasons = [
        {
          id: 'season-1',
          name: 'Temporada 1: Início da Jornada',
          theme: 'Rock Clássico',
          startDate: new Date('2024-01-01'),
          endDate: new Date('2024-12-31'),
          isActive: true,
          totalSongs: 8,
          rewards: [
            'Tema Dourado',
            'Avatar Exclusivo',
            '1000 Pontos',
            "Título 'Rock Master'",
          ],
        },
        {
          id: 'season-2',
          name: 'Temporada 2: Era Digital',
          theme: 'Synthwave',
          startDate: new Date('2024-04-01'),
          endDate: new Date('2024-06-30'),
          isActive: false,
          totalSongs: 6,
          rewards: [
            'Efeitos Neon',
            "Título 'Digital Master'",
            '2000 Pontos',
            'Avatar Cyberpunk',
          ],
        },
      ];

      const createdSeasons = [];
      for (const seasonData of seasons) {
        try {
          const existingSeason = await SeasonService.getSeasonById(
            seasonData.id
          );
          if (!existingSeason) {
            const season = await SeasonService.createSeason(seasonData);
            createdSeasons.push(season);
          }
        } catch (error) {
          console.error(`Erro ao criar season ${seasonData.id}:`, error);
        }
      }

      return NextResponse.json({
        message: 'Seasons criadas com sucesso!',
        createdSeasons,
      });
    } catch (error) {
      console.error('Erro ao criar seasons:', error);
      return NextResponse.json(
        { message: 'Falha ao criar seasons.' },
        { status: 500 }
      );
    }
  })
);
