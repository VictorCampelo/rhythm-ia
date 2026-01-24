'use client';

import { useAchievements } from '@/hooks/use-achievements';
import { useIntl } from '@/providers/IntlProvider';
import { useCallback, useMemo, useState } from 'react';

export type ExperimentalAchievementsFilter =
  | 'all'
  | 'unlocked'
  | 'locked'
  | 'trophies';
type FilterInfo = {
  value: ExperimentalAchievementsFilter;
  label: string;
  count: number;
};
const TROPHY_RARITIES = new Set(['epic', 'legendary']);

export function useExperimentalAchievementsData() {
  const { t } = useIntl();
  const {
    achievements,
    userAchievements,
    userPoints,
    loading,
    isAuthenticated,
    refreshAchievements,
  } = useAchievements();
  const [search, setSearch] = useState(''),
    [filter, setFilter] = useState<ExperimentalAchievementsFilter>('all');
  const [refreshing, setRefreshing] = useState(false),
    [volume, setVolume] = useState(1);

  const unlockedIds = useMemo(
    () => new Set(userAchievements.map(ua => ua.achievementId)),
    [userAchievements]
  );
  const trophyAchievements = useMemo(
    () => achievements.filter(a => TROPHY_RARITIES.has(a.rarity)),
    [achievements]
  );
  const nextUnlocks = useMemo(
    () => achievements.filter(a => !unlockedIds.has(a.id)).slice(0, 3),
    [achievements, unlockedIds]
  );
  const progress = achievements.length
    ? (unlockedIds.size / achievements.length) * 100
    : 0;

  const filters = useMemo<FilterInfo[]>(
    () => [
      {
        value: 'all',
        label: t('profile.all', 'profile'),
        count: achievements.length,
      },
      {
        value: 'unlocked',
        label: t('profile.unlocked', 'profile'),
        count: unlockedIds.size,
      },
      {
        value: 'locked',
        label: t('profile.locked', 'profile'),
        count: achievements.length - unlockedIds.size,
      },
      {
        value: 'trophies',
        label: t('profile.trophies', 'profile'),
        count: trophyAchievements.length,
      },
    ],
    [achievements.length, trophyAchievements.length, t, unlockedIds.size]
  );

  const heroTitle = t('profile.achievements', 'profile'),
    heroSubtitle = t('profile.progress', 'profile');
  const visibleAchievements = useMemo(() => {
    const term = search.toLowerCase();
    return achievements.filter(a => {
      const matchesSearch =
        a.name.toLowerCase().includes(term) ||
        a.description.toLowerCase().includes(term);
      const isUnlocked = unlockedIds.has(a.id);
      const matchesFilter =
        filter === 'all' ||
        (filter === 'unlocked' && isUnlocked) ||
        (filter === 'locked' && !isUnlocked) ||
        (filter === 'trophies' && TROPHY_RARITIES.has(a.rarity));
      return matchesSearch && matchesFilter;
    });
  }, [achievements, filter, search, unlockedIds]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refreshAchievements();
    } finally {
      setRefreshing(false);
    }
  }, [refreshAchievements]);

  return {
    achievements: visibleAchievements,
    totalAchievements: achievements.length,
    trophyAchievements,
    nextUnlocks,
    unlockedIds,
    filters,
    totalPoints: userPoints?.totalPoints ?? 0,
    progress,
    loading,
    isAuthenticated,
    refreshing,
    handleRefresh,
    volume,
    setVolume,
    search,
    setSearch,
    filter,
    setFilter,
    userAchievements,
    emptyMessage:
      t('profile.noResults', 'profile') ?? 'Nenhuma conquista encontrada.',
    signInMessage: t('profile.signInToView', 'profile'),
    heroTitle,
    heroSubtitle,
  };
}
