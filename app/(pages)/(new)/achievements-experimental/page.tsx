'use client';

import { useIntl } from '@/providers/IntlProvider';
import { FileMusic, Music, Trophy, UploadCloud, Users } from 'lucide-react';
import { useMemo } from 'react';
import { ExperimentalTwoColumnLayout } from '../experimental/components/ExperimentalTwoColumnLayout';
import { ExperimentalAchievementFilters } from './components/ExperimentalAchievementFilters';
import { ExperimentalAchievementsGrid } from './components/ExperimentalAchievementsGrid';
import { ExperimentalAchievementsHero } from './components/ExperimentalAchievementsHero';
import { ExperimentalAchievementsSidebar } from './components/ExperimentalAchievementsSidebar';
import { useExperimentalAchievementsData } from './components/useExperimentalAchievementsData';

export default function AchievementsExperimentalPage() {
  const { t } = useIntl();
  const {
    achievements,
    trophyAchievements,
    nextUnlocks,
    unlockedIds,
    filters,
    totalPoints,
    progress,
    loading,
    isAuthenticated,
    handleRefresh,
    refreshing,
    volume,
    setVolume,
    search,
    setSearch,
    filter,
    setFilter,
    userAchievements,
    emptyMessage,
    signInMessage,
    heroTitle,
    heroSubtitle,
  } = useExperimentalAchievementsData();

  const menuItems = useMemo(
    () => [
      {
        id: 'library',
        label: t('tabs.library.label', 'songs'),
        icon: Music,
        href: '/experimental',
        disabled: false,
      },
      {
        id: 'community',
        label: t('tabs.community.label', 'songs'),
        icon: Users,
        href: '/community',
        disabled: false,
      },
      {
        id: 'achievements',
        label: t('tabs.achievements.label', 'profile') ?? 'Achievements',
        icon: Trophy,
        href: '/achievements-experimental',
        disabled: true,
      },
      {
        id: 'uploads',
        label: t('tabs.uploads.label', 'songs'),
        icon: UploadCloud,
        href: '/upload-experimental',
        disabled: false,
      },
      {
        id: 'collection',
        label: t('tabs.collection.label', 'songs'),
        icon: FileMusic,
        href: '/collection-experimental',
        disabled: false,
      },
    ],
    [t]
  );

  return (
    <ExperimentalTwoColumnLayout
      leftPanelContent={
        <div className='space-y-4'>
          <ExperimentalAchievementsHero
            title={heroTitle}
            subtitle={heroSubtitle}
            progress={progress}
            unlockedCount={unlockedIds.size}
            totalCount={achievements.length}
            totalPoints={totalPoints}
            trophyCount={trophyAchievements.length}
            loading={loading}
          />
          <ExperimentalAchievementFilters
            filters={filters}
            activeFilter={filter}
            onFilterChange={setFilter}
            search={search}
            onSearchChange={setSearch}
          />
          <ExperimentalAchievementsGrid
            achievements={achievements}
            unlockedIds={unlockedIds}
            userAchievements={userAchievements}
            loading={loading}
            isAuthenticated={isAuthenticated}
            emptyMessage={emptyMessage}
            signInMessage={signInMessage}
          />
        </div>
      }
      rightPanelContent={
        <ExperimentalAchievementsSidebar
          trophies={trophyAchievements}
          unlockedIds={unlockedIds}
          loading={loading}
          nextUnlocks={nextUnlocks}
          onRefresh={handleRefresh}
          refreshing={refreshing}
        />
      }
      headerGradient='from-yellow-500/10 via-amber-500/5 to-yellow-500/10'
      menuItems={menuItems}
      volume={volume}
      onVolumeChange={setVolume}
    />
  );
}
