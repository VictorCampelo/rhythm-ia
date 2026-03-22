import { NextResponse } from 'next/server';
import { getDailyChallengesCollection } from '@/lib/database/collections';
import { withSeedAuth, withSecurity } from '@/lib/utils/api-utils';

export const POST = withSecurity(
  withSeedAuth(async () => {
    try {
      const dailyChallengesCollection = await getDailyChallengesCollection();

      const challenges = [
        {
          id: 'daily_score_50k',
          date: new Date(),
          title: 'Pontuador Diário',
          description: 'Alcance 50.000 pontos hoje',
          type: 'score' as const,
          target: 50000,
          pointsReward: 100,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'daily_accuracy_95',
          date: new Date(),
          title: 'Precisão Perfeita',
          description: 'Alcance 95% de precisão em uma partida',
          type: 'accuracy' as const,
          target: 95,
          pointsReward: 150,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'daily_combo_100',
          date: new Date(),
          title: 'Combo Master',
          description: 'Alcance um combo de 100',
          type: 'combo' as const,
          target: 100,
          pointsReward: 120,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'daily_perfect_2',
          date: new Date(),
          title: 'Perfeccionista',
          description: 'Complete 2 músicas com 100% de precisão',
          type: 'perfect_songs' as const,
          target: 2,
          pointsReward: 200,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'daily_rank_a',
          date: new Date(),
          title: 'Rank A',
          description: 'Alcance rank A em uma partida',
          type: 'rank_achievement' as const,
          target: 4,
          pointsReward: 180,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      await dailyChallengesCollection.deleteMany({});
      await dailyChallengesCollection.insertMany(challenges);

      return NextResponse.json({
        success: true,
        challengesCount: challenges.length,
      });
    } catch (error) {
      console.error('Error seeding daily challenges:', error);
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  })
);
