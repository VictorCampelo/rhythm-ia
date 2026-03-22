import { STORE_ITEM_COST_BY_ID } from '@/lib/constants/economy';
import {
  getAchievementsCollection,
  getPremiumFeaturesCollection,
} from '@/lib/database/collections';
import { Achievement } from '@/lib/types/collections';
import { withSeedAuth, withSecurity } from '@/lib/utils/api-utils';
import { NextResponse } from 'next/server';

type Category =
  | 'games'
  | 'score'
  | 'accuracy'
  | 'combo'
  | 'perfection'
  | 'total_score'
  | 'daily'
  | 'streak'
  | 'mastery';

interface ChainParams {
  idPrefix: string;
  namePrefix: string;
  descSuffix: string;
  icon: string;
  category: Category;
  type: any;
  steps: {
    value: number;
    nameSuffix?: string;
    rarity?: 'common' | 'rare' | 'epic' | 'legendary';
    reward?: number;
    songId?: string;
  }[];
}

function generateChain(params: ChainParams): Achievement[] {
  return params.steps.map((step, index) => {
    let rarity: 'common' | 'rare' | 'epic' | 'legendary' = 'common';
    if (index >= params.steps.length * 0.9) rarity = 'legendary';
    else if (index >= params.steps.length * 0.6) rarity = 'epic';
    else if (index >= params.steps.length * 0.3) rarity = 'rare';

    if (step.rarity) rarity = step.rarity;

    let rewardMultiplier = 1;
    if (rarity === 'legendary') rewardMultiplier = 5;
    else if (rarity === 'epic') rewardMultiplier = 3;
    else if (rarity === 'rare') rewardMultiplier = 2;

    const reward = step.reward || (index + 1) * 50 * rewardMultiplier;

    return {
      id: `${params.idPrefix}_${step.value}`,
      name: step.nameSuffix
        ? `${params.namePrefix} ${step.nameSuffix}`
        : `${params.namePrefix} Level ${index + 1}`,
      description: `${params.descSuffix} ${step.value.toLocaleString()}${
        params.idPrefix.includes('accuracy') ? '%' : ''
      }`,
      icon: params.icon,
      category: params.category as any,
      rarity: rarity as any,
      pointsReward: reward,
      requirements: {
        type: params.type,
        value: step.value,
        songId: step.songId,
      },
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  });
}

export const POST = withSecurity(
  withSeedAuth(async () => {
    try {
      const achievementsCollection = await getAchievementsCollection();
      const premiumFeaturesCollection = await getPremiumFeaturesCollection();

      const allAchievements: Achievement[] = [
        ...generateChain({
          idPrefix: 'games',
          namePrefix: 'Veterano',
          descSuffix: 'Complete um total de partidas:',
          icon: '🎮',
          category: 'games',
          type: 'games_played',
          steps: [
            { value: 1, nameSuffix: 'Novato', rarity: 'common' },
            { value: 5 },
            { value: 10 },
            { value: 20 },
            { value: 30 },
            { value: 50, nameSuffix: 'Entusiasta', rarity: 'rare' },
            { value: 75 },
            { value: 100 },
            { value: 150 },
            { value: 200 },
            { value: 300, nameSuffix: 'Viciado', rarity: 'epic' },
            { value: 400 },
            { value: 500 },
            { value: 600 },
            { value: 700 },
            { value: 800 },
            { value: 900 },
            {
              value: 1000,
              nameSuffix: 'Lenda das Pistas',
              rarity: 'legendary',
            },
            { value: 1250 },
            { value: 1500 },
            { value: 2000 },
            { value: 2500 },
            { value: 3000 },
            { value: 4000 },
            {
              value: 5000,
              nameSuffix: 'Imortal do Ritmo',
              rarity: 'legendary',
            },
          ],
        }),
        ...generateChain({
          idPrefix: 'score',
          namePrefix: 'High Score',
          descSuffix: 'Alcance uma pontuação em uma única partida de:',
          icon: '⭐',
          category: 'score',
          type: 'score',
          steps: [
            { value: 5000 },
            { value: 10000 },
            { value: 25000 },
            { value: 50000 },
            { value: 75000 },
            { value: 100000, nameSuffix: 'Bronze', rarity: 'rare' },
            { value: 125000 },
            { value: 150000 },
            { value: 175000 },
            { value: 200000 },
            { value: 250000, nameSuffix: 'Prata', rarity: 'epic' },
            { value: 300000 },
            { value: 350000 },
            { value: 400000 },
            { value: 450000 },
            { value: 500000, nameSuffix: 'Ouro', rarity: 'legendary' },
            { value: 600000 },
            { value: 700000 },
            { value: 800000 },
            { value: 900000 },
            { value: 1000000, nameSuffix: 'Diamante', rarity: 'legendary' },
            { value: 1500000 },
            { value: 2000000 },
            { value: 3000000 },
            { value: 5000000, nameSuffix: 'Divindade', rarity: 'legendary' },
          ],
        }),
        ...generateChain({
          idPrefix: 'combo',
          namePrefix: 'Combo Master',
          descSuffix: 'Alcance um combo máximo de:',
          icon: '🏮',
          category: 'combo',
          type: 'combo',
          steps: [
            { value: 10 },
            { value: 25 },
            { value: 50 },
            { value: 75 },
            { value: 100 },
            { value: 125 },
            { value: 150 },
            { value: 175 },
            { value: 200 },
            { value: 225 },
            { value: 250, nameSuffix: 'Inquebrável', rarity: 'epic' },
            { value: 275 },
            { value: 300 },
            { value: 325 },
            { value: 350 },
            { value: 375 },
            { value: 400, nameSuffix: 'Deus do Combo', rarity: 'legendary' },
            { value: 450 },
            { value: 500 },
            { value: 600 },
            { value: 700 },
            { value: 800 },
            { value: 900 },
            { value: 1000 },
            { value: 2000, nameSuffix: 'Omnipotente', rarity: 'legendary' },
          ],
        }),
        ...generateChain({
          idPrefix: 'perfect',
          namePrefix: 'Perfeccionista',
          descSuffix: 'Consiga 100% de precisão em músicas diferentes:',
          icon: '🧿',
          category: 'perfection',
          type: 'perfect_songs',
          steps: [
            { value: 1 },
            { value: 2 },
            { value: 3 },
            { value: 4 },
            { value: 5 },
            { value: 7 },
            { value: 10, nameSuffix: 'Mestre', rarity: 'rare' },
            { value: 13 },
            { value: 15 },
            { value: 18 },
            { value: 20 },
            { value: 25, nameSuffix: 'Elite', rarity: 'epic' },
            { value: 30 },
            { value: 35 },
            { value: 40 },
            { value: 45 },
            { value: 50, nameSuffix: 'Divino', rarity: 'legendary' },
            { value: 60 },
            { value: 70 },
            { value: 80 },
            { value: 90 },
            { value: 100 },
            { value: 150 },
            { value: 200 },
            { value: 500, nameSuffix: 'Absoluto', rarity: 'legendary' },
          ],
        }),
        ...generateChain({
          idPrefix: 'totalscore',
          namePrefix: 'Pontuação Total',
          descSuffix: 'Acumule uma pontuação total de:',
          icon: '📊',
          category: 'total_score',
          type: 'score', // Note: Need to ensure AchievementService handles 'total_score' separately if needed,
          // or just use this for manual validation.
          steps: [
            { value: 10000 },
            { value: 50000 },
            { value: 100000 },
            { value: 250000 },
            { value: 500000 },
            { value: 1000000 },
            { value: 2500000 },
            { value: 5000000 },
            { value: 7500000 },
            { value: 10000000 },
            { value: 25000000, rarity: 'epic' },
            { value: 50000000 },
            { value: 75000000 },
            { value: 100000000 },
            { value: 150000000 },
            { value: 200000000, rarity: 'legendary' },
            { value: 300000000 },
            { value: 400000000 },
            { value: 500000000 },
            { value: 750000000 },
            {
              value: 1000000000,
              nameSuffix: 'Bilionário do Ritmo',
              rarity: 'legendary',
            },
            { value: 2000000000 },
            { value: 5000000000 },
            { value: 10000000000 },
            {
              value: 100000000000,
              nameSuffix: 'Entidade do Som',
              rarity: 'legendary',
            },
          ],
        }),
        ...generateChain({
          idPrefix: 'accuracy',
          namePrefix: 'Precisão Cirúrgica',
          descSuffix: 'Mantenha uma precisão média de:',
          icon: '🎯',
          category: 'accuracy',
          type: 'accuracy',
          steps: [
            { value: 80 },
            { value: 85 },
            { value: 88 },
            { value: 90 },
            { value: 91 },
            { value: 92 },
            { value: 93 },
            { value: 94 },
            { value: 95, rarity: 'rare' },
            { value: 96 },
            { value: 96.5 },
            { value: 97 },
            { value: 97.5 },
            { value: 98, rarity: 'epic' },
            { value: 98.2 },
            { value: 98.4 },
            { value: 98.6 },
            { value: 98.8 },
            { value: 99, rarity: 'legendary' },
            { value: 99.2 },
            { value: 99.4 },
            { value: 99.6 },
            { value: 99.8 },
            { value: 99.9 },
            { value: 100, nameSuffix: 'Perfeição Pura', rarity: 'legendary' },
          ],
        }),
        ...generateChain({
          idPrefix: 'daily',
          namePrefix: 'Dedicado',
          descSuffix: 'Complete desafios diários totalizando:',
          icon: '📅',
          category: 'daily',
          type: 'daily_goal' as any,
          steps: [
            { value: 1 },
            { value: 2 },
            { value: 3 },
            { value: 5 },
            { value: 7 },
            { value: 10 },
            { value: 14 },
            { value: 21 },
            { value: 30, nameSuffix: 'Mensal', rarity: 'rare' },
            { value: 45 },
            { value: 60 },
            { value: 75 },
            { value: 90, nameSuffix: 'Trimestral', rarity: 'epic' },
            { value: 100 },
            { value: 120 },
            { value: 150 },
            { value: 180, nameSuffix: 'Semestral', rarity: 'epic' },
            { value: 210 },
            { value: 240 },
            { value: 270 },
            { value: 300 },
            { value: 365, nameSuffix: 'Anual', rarity: 'legendary' },
            { value: 500 },
            { value: 730 },
            { value: 1000, nameSuffix: 'Eterno', rarity: 'legendary' },
          ],
        }),
        ...generateChain({
          idPrefix: 'playtime',
          namePrefix: 'Tempo de Voo',
          descSuffix: 'Jogue por um total de segundos:',
          icon: '⏳',
          category: 'games',
          type: 'play_time',
          steps: [
            { value: 300 },
            { value: 900 },
            { value: 1800 },
            { value: 3600, nameSuffix: '1 Hora', rarity: 'rare' },
            { value: 7200 },
            { value: 10800 },
            { value: 18000, nameSuffix: '5 Horas', rarity: 'rare' },
            { value: 36000, nameSuffix: '10 Horas', rarity: 'epic' },
            { value: 54000 },
            { value: 72000, nameSuffix: '20 Horas', rarity: 'epic' },
            { value: 100000 },
            { value: 180000, nameSuffix: '50 Horas', rarity: 'legendary' },
            { value: 250000 },
            { value: 360000, nameSuffix: '100 Horas', rarity: 'legendary' },
            { value: 500000 },
            { value: 750000 },
            {
              value: 1000000,
              nameSuffix: '277 Horas',
              rarity: 'legendary',
            },
            { value: 1500000 },
            { value: 2000000 },
            { value: 3000000 },
            { value: 5000000 },
            { value: 10000000 },
            { value: 20000000 },
            { value: 50000000 },
            {
              value: 100000000,
              nameSuffix: 'O Tempo é Ilusão',
              rarity: 'legendary',
            },
          ],
        }),
      ];

      const premiumFeatures = [
        {
          id: 'custom_theme',
          name: 'Tema Personalizado',
          description: 'Desbloqueie temas visuais exclusivos',
          icon: '🎨',
          category: 'cosmetic' as const,
          pointsCost: STORE_ITEM_COST_BY_ID['custom_theme'] ?? 1000,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'early_access',
          name: 'Acesso Antecipado',
          description: 'Jogue músicas antes do lançamento oficial',
          icon: '🚀',
          category: 'early_access' as const,
          pointsCost: STORE_ITEM_COST_BY_ID['early_access'] ?? 2000,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'exclusive_songs',
          name: 'Músicas Exclusivas',
          description: 'Acesso a músicas exclusivas premium',
          icon: '🎵',
          category: 'exclusive' as const,
          pointsCost: STORE_ITEM_COST_BY_ID['exclusive_music'] ?? 1500,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },

        {
          id: 'practice_mode',
          name: 'Modo Prática',
          description: 'Modo de prática sem pontuação',
          icon: '🎯',
          category: 'gameplay' as const,
          pointsCost: STORE_ITEM_COST_BY_ID['practice_mode'] ?? 500,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      await achievementsCollection.deleteMany({});
      await premiumFeaturesCollection.deleteMany({});

      // Bulk insert for efficiency
      await achievementsCollection.insertMany(allAchievements);
      await premiumFeaturesCollection.insertMany(premiumFeatures);

      return NextResponse.json({
        success: true,
        achievementsCount: allAchievements.length,
        premiumFeaturesCount: premiumFeatures.length,
      });
    } catch (error) {
      console.error('Error seeding achievements:', error);
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  })
);
