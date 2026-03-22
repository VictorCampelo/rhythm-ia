import {
  DAILY_CHALLENGE_TEMPLATES,
  CHALLENGE_TYPES,
} from '@/lib/constants/daily-challenges';
import {
  CREATOR_ROYALTY_POINTS,
  DEFAULT_EXCLUSIVE_MUSIC_PRICE,
  POINTS_PER_SCORE,
  RANK_BONUS_POINTS,
  STORE_ITEMS,
} from '@/lib/constants/economy';
import { getAchievementsCollection } from '@/lib/database/collections';
import { PointEconomySetting } from '@/lib/types/economy-settings';

const DAILY_REWARD_BASE = 100;
const STREAK_BONUS_MULTIPLIER = 0.5;
const MAX_STREAK_BONUS = 5;

const DEFAULT_SOURCE_MAP = {
  points: 'legacy-hardcoded',
} as const;

function buildPointSettingId(type: string, identifier: string) {
  return `point:${type}:${identifier}`;
}

async function buildAchievementRewardDefaults(): Promise<
  PointEconomySetting[]
> {
  try {
    const achievementsCollection = await getAchievementsCollection();
    const achievements = await achievementsCollection
      .find(
        {},
        {
          projection: {
            id: 1,
            name: 1,
            category: 1,
            pointsReward: 1,
            requirements: 1,
            isActive: 1,
          },
        }
      )
      .sort({ id: 1 })
      .toArray();

    return achievements.map(achievement => ({
      id: buildPointSettingId('achievement_reward', achievement.id),
      kind: 'points',
      type: 'achievement_reward',
      identifier: achievement.id,
      value: achievement.pointsReward,
      description: `Reward for achievement "${achievement.name}"`,
      isActive: achievement.isActive ?? true,
      source: 'achievements-collection',
      metadata: {
        achievementCategory: achievement.category,
        requirementType: achievement.requirements?.type,
        requirementValue: achievement.requirements?.value,
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    }));
  } catch (error) {
    console.error('Failed to build achievement economy defaults:', error);
    return [];
  }
}

function buildDailyChallengeRewardDefaults(): PointEconomySetting[] {
  return [
    ...DAILY_CHALLENGE_TEMPLATES.SCORE.targets.map((target, index) => ({
      challengeType: CHALLENGE_TYPES.SCORE,
      target,
      reward: DAILY_CHALLENGE_TEMPLATES.SCORE.rewards[index],
    })),
    ...DAILY_CHALLENGE_TEMPLATES.ACCURACY.targets.map((target, index) => ({
      challengeType: CHALLENGE_TYPES.ACCURACY,
      target,
      reward: DAILY_CHALLENGE_TEMPLATES.ACCURACY.rewards[index],
    })),
    ...DAILY_CHALLENGE_TEMPLATES.COMBO.targets.map((target, index) => ({
      challengeType: CHALLENGE_TYPES.COMBO,
      target,
      reward: DAILY_CHALLENGE_TEMPLATES.COMBO.rewards[index],
    })),
    ...DAILY_CHALLENGE_TEMPLATES.PERFECT_SONGS.targets.map((target, index) => ({
      challengeType: CHALLENGE_TYPES.PERFECT_SONGS,
      target,
      reward: DAILY_CHALLENGE_TEMPLATES.PERFECT_SONGS.rewards[index],
    })),
    ...DAILY_CHALLENGE_TEMPLATES.PLAY_TIME.targets.map((target, index) => ({
      challengeType: CHALLENGE_TYPES.PLAY_TIME,
      target,
      reward: DAILY_CHALLENGE_TEMPLATES.PLAY_TIME.rewards[index],
    })),
  ].map(setting => ({
    id: buildPointSettingId(
      'daily_challenge_reward',
      `${setting.challengeType}_${setting.target}`
    ),
    kind: 'points' as const,
    type: 'daily_challenge_reward' as const,
    identifier: `${setting.challengeType}_${setting.target}`,
    value: setting.reward,
    description: `Daily challenge reward for ${setting.challengeType} target ${setting.target}`,
    isActive: true,
    source: 'daily-challenge-templates',
    metadata: {
      challengeType: setting.challengeType,
      target: setting.target,
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  }));
}

function buildStaticPointDefaults(): PointEconomySetting[] {
  const staticDefaults: PointEconomySetting[] = [
    {
      id: buildPointSettingId('game_points_divisor', 'score_divisor'),
      kind: 'points',
      type: 'game_points_divisor',
      identifier: 'score_divisor',
      value: POINTS_PER_SCORE,
      description: 'Score divisor used to convert match score into base points',
      isActive: true,
      source: DEFAULT_SOURCE_MAP.points,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: buildPointSettingId('game_rank_bonus', 'rank_s_plus'),
      kind: 'points',
      type: 'game_rank_bonus',
      identifier: 'rank_s_plus',
      value: RANK_BONUS_POINTS['S+'],
      description: 'Bonus points granted for S+ rank',
      isActive: true,
      source: DEFAULT_SOURCE_MAP.points,
      metadata: { rank: 'S+' },
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: buildPointSettingId('game_rank_bonus', 'rank_s'),
      kind: 'points',
      type: 'game_rank_bonus',
      identifier: 'rank_s',
      value: RANK_BONUS_POINTS.S,
      description: 'Bonus points granted for S rank',
      isActive: true,
      source: DEFAULT_SOURCE_MAP.points,
      metadata: { rank: 'S' },
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: buildPointSettingId('game_rank_bonus', 'rank_a'),
      kind: 'points',
      type: 'game_rank_bonus',
      identifier: 'rank_a',
      value: RANK_BONUS_POINTS.A,
      description: 'Bonus points granted for A rank',
      isActive: true,
      source: DEFAULT_SOURCE_MAP.points,
      metadata: { rank: 'A' },
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: buildPointSettingId('creator_royalty', 'community_play'),
      kind: 'points',
      type: 'creator_royalty',
      identifier: 'community_play',
      value: CREATOR_ROYALTY_POINTS,
      description:
        'Points paid to a creator when another player plays a community song',
      isActive: true,
      source: DEFAULT_SOURCE_MAP.points,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: buildPointSettingId('daily_login_reward', 'base'),
      kind: 'points',
      type: 'daily_login_reward',
      identifier: 'base',
      value: DAILY_REWARD_BASE,
      description: 'Base daily login reward before streak multipliers',
      isActive: true,
      source: 'engagement-service',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: buildPointSettingId('daily_login_multiplier', 'streak_bonus'),
      kind: 'points',
      type: 'daily_login_multiplier',
      identifier: 'streak_bonus',
      value: STREAK_BONUS_MULTIPLIER,
      description: 'Multiplier added per login streak day',
      isActive: true,
      source: 'engagement-service',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: buildPointSettingId('daily_login_multiplier_cap', 'max_multiplier'),
      kind: 'points',
      type: 'daily_login_multiplier_cap',
      identifier: 'max_multiplier',
      value: MAX_STREAK_BONUS,
      description: 'Maximum multiplier applied to daily login rewards',
      isActive: true,
      source: 'engagement-service',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: buildPointSettingId('music_price_default', 'exclusive_music_default'),
      kind: 'points',
      type: 'music_price_default',
      identifier: 'exclusive_music_default',
      value: DEFAULT_EXCLUSIVE_MUSIC_PRICE,
      description:
        'Default points price for exclusive music when a song does not define one',
      isActive: true,
      source: DEFAULT_SOURCE_MAP.points,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    ...STORE_ITEMS.map(item => ({
      id: buildPointSettingId('store_item_cost', item.id),
      kind: 'points' as const,
      type: 'store_item_cost' as const,
      identifier: item.id,
      value: item.cost,
      description: `Store item cost for ${item.id}`,
      isActive: !item.isComingSoon,
      source: DEFAULT_SOURCE_MAP.points,
      metadata: {
        category: item.category,
        subcategory: item.subcategory,
        isComingSoon: item.isComingSoon ?? false,
        isConsumable: item.isConsumable ?? false,
        link: item.link,
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    })),
    ...buildDailyChallengeRewardDefaults(),
  ];

  return staticDefaults;
}

export async function buildDefaultPointSettings(): Promise<
  PointEconomySetting[]
> {
  const defaults = [
    ...buildStaticPointDefaults(),
    ...(await buildAchievementRewardDefaults()),
  ];

  return defaults.sort((left, right) => left.id.localeCompare(right.id));
}
