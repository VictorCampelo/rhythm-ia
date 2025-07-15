import { NextResponse } from "next/server";
import { SeasonService } from "@/lib/services/season-service";

const seasons = [
  {
    id: "season-1",
    name: "Temporada 1: Início da Jornada",
    theme: "Rock Clássico",
    startDate: new Date("2024-01-01"),
    endDate: new Date("2024-12-31"),
    isActive: true,
    totalSongs: 4,
    rewards: ["Tema Dourado", "Avatar Exclusivo", "1000 Pontos"]
  },
  {
    id: "season-2",
    name: "Temporada 2: Era Digital",
    theme: "Synthwave",
    startDate: new Date("2024-01-01"),
    endDate: new Date("2024-12-31"),
    isActive: true,
    totalSongs: 4,
    rewards: ["Efeitos Neon", "Título 'Digital Master'", "2000 Pontos"]
  }
];

export async function GET() {
  try {
    const createdSeasons = [];

    for (const seasonData of seasons) {
      try {
        const existingSeason = await SeasonService.getSeasonById(seasonData.id);

        if (existingSeason) {
          const updatedSeason = await SeasonService.updateSeason(seasonData.id, seasonData);
          createdSeasons.push(updatedSeason);
        } else {
          const newSeason = await SeasonService.createSeason(seasonData);
          createdSeasons.push(newSeason);
        }
      } catch (error) {
        console.error(`Error processing season ${seasonData.id}:`, error);
      }
    }

    return NextResponse.json({
      message: 'Seasons seeded successfully!',
      seededCount: createdSeasons.length,
      seasons: createdSeasons
    });
  } catch (error) {
    console.error('Seeding failed:', error);
    return NextResponse.json(
      { message: 'Failed to seed seasons.' },
      { status: 500 },
    );
  }
}
