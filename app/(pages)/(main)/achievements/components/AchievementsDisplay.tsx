'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAchievements } from '@/hooks/use-achievements';
import { useIntl } from '@/providers/IntlProvider';
import { Coins, Lock, RefreshCw, Star, Trophy } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

const rarityColors: Record<string, string> = {
  common: 'bg-gray-400 dark:bg-gray-600 text-white',
  rare: 'bg-blue-400 dark:bg-blue-600 text-white',
  epic: 'bg-purple-400 dark:bg-purple-600 text-white',
  legendary: 'bg-yellow-400 dark:bg-yellow-600 text-black',
};

function TrophyCase(props: {
  t: (key: string, namespace: string) => string;
  unlockedTrophiesCount: number;
  trophyAchievements: Array<{
    id: string;
    name: string;
    description: string;
    icon: string;
  }>;
  handleValidate: () => void;
  isValidating: boolean;
  has: (id: string) => boolean;
}) {
  return (
    <section>
      <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4'>
        <h3 className='text-lg sm:text-xl font-bold flex items-center gap-2'>
          <Trophy className='w-5 h-5 sm:w-6 sm:h-6 text-yellow-500' />
          {props.t('profile.trophies', 'profile')} (
          {props.unlockedTrophiesCount}/{props.trophyAchievements.length})
        </h3>

        <Button
          variant='outline'
          size='sm'
          onClick={props.handleValidate}
          disabled={props.isValidating}
          className='border-indigo-500/30 bg-indigo-500/5 hover:bg-indigo-500/10 text-indigo-400 gap-2 font-bold text-xs sm:text-sm w-full sm:w-auto'
        >
          <RefreshCw
            className={`w-3 h-3 sm:w-4 sm:h-4 ${props.isValidating ? 'animate-spin' : ''}`}
          />
          {props.isValidating
            ? props.t('profile.messages.syncing', 'profile')
            : props.t('profile.messages.syncAction', 'profile')}
        </Button>
      </div>

      <div className='grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 sm:gap-3 md:gap-4'>
        {props.trophyAchievements.map(trophy => {
          const isUnlocked = props.has(trophy.id);
          return (
            <div
              key={trophy.id}
              className={`relative group aspect-square rounded-xl sm:rounded-2xl border flex flex-col items-center justify-center p-2 sm:p-3 md:p-4 transition-all duration-300 ${isUnlocked ? 'bg-gradient-to-b from-slate-800 to-slate-900 border-yellow-500/40 shadow-lg shadow-yellow-500/10 cursor-help' : 'bg-slate-900/50 border-slate-800 grayscale opacity-60'}`}
              title={trophy.name + ': ' + trophy.description}
            >
              <div
                className={`text-xl sm:text-2xl md:text-3xl mb-1 sm:mb-2 transition-transform duration-300 ${isUnlocked ? 'group-hover:scale-110 drop-shadow-[0_0_10px_rgba(234,179,8,0.5)]' : 'grayscale filter contrast-50'}`}
              >
                {isUnlocked ? trophy.icon : '🔒'}
              </div>
              <div
                className={`text-[8px] sm:text-[10px] md:text-xs font-semibold uppercase tracking-wide text-center line-clamp-2 ${isUnlocked ? 'text-yellow-400' : 'text-slate-500'}`}
              >
                {trophy.name}
              </div>
              {isUnlocked && (
                <Badge className='absolute -top-1 -right-1 sm:-top-2 sm:-right-2 bg-yellow-500 text-black text-[6px] sm:text-[8px] font-black h-4 w-4 sm:h-5 sm:w-5 rounded-full flex items-center justify-center border-2 border-slate-900 shadow-xl'>
                  !
                </Badge>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function ContentCard(props: {
  achievement: {
    id: string;
    name: string;
    description: string;
    icon: string;
    rarity: string;
    pointsReward: number;
    requirements: {
      type: string;
      value: number;
    };
  };
  isUnlocked: boolean;
  userAchievement?: {
    unlockedAt: string | Date;
  } | null;
  rarityColor: string;
  t: (key: string, namespace: string) => string;
}) {
  return (
    <Card
      className={`group relative overflow-hidden transition-all duration-300 border-slate-800 hover:border-slate-700 hover:shadow-xl hover:shadow-indigo-500/10 ${props.isUnlocked ? 'bg-gradient-to-br from-slate-800/40 to-slate-900/60' : 'bg-slate-900/40 opacity-50 border-dashed'}`}
    >
      <CardHeader className='pb-2 p-3 sm:p-4 lg:p-5'>
        <div className='flex items-start justify-between gap-2 mb-2'>
          <div
            className={`text-2xl sm:text-3xl lg:text-4xl transition-transform duration-300 ${props.isUnlocked ? 'group-hover:scale-110 drop-shadow-[0_0_12px_rgba(255,255,255,0.3)]' : 'grayscale filter contrast-50'}`}
          >
            {props.achievement.icon}
          </div>
          <Badge
            className={`${props.rarityColor} text-[9px] sm:text-[10px] lg:text-xs py-1 px-2 sm:px-2.5 uppercase font-black tracking-tight rounded-full shadow-lg`}
          >
            {props.achievement.rarity}
          </Badge>
        </div>
        <CardTitle
          className={`text-sm sm:text-base lg:text-lg font-bold tracking-tight transition-colors line-clamp-2 leading-tight ${props.isUnlocked ? 'text-white' : 'text-slate-500'}`}
        >
          {props.achievement.name}
        </CardTitle>
      </CardHeader>

      <CardContent className='pt-0 p-3 sm:p-4 lg:p-5'>
        <p className='text-xs sm:text-sm text-slate-400 mb-3 line-clamp-2 min-h-[2.5rem] font-medium leading-relaxed'>
          {props.achievement.description}
        </p>

        <div className='flex items-center justify-between gap-2'>
          <div className='flex items-center gap-1.5 text-slate-400 bg-slate-800/80 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-lg border border-slate-700/50'>
            <Lock className='w-3 h-3 sm:w-3.5 sm:h-3.5' />
            <span className='font-bold uppercase tracking-tight text-[10px] sm:text-xs'>
              {props.achievement.requirements.value.toLocaleString()}{' '}
              {props.achievement.requirements.type.replace('_', ' ')}
            </span>
          </div>
          <div className='flex items-center gap-1 font-black text-yellow-500 bg-yellow-500/10 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-lg border border-yellow-500/30 text-[10px] sm:text-xs'>
            <Coins className='w-3 h-3 sm:w-3.5 sm:h-3.5' />
            <span>+{props.achievement.pointsReward}</span>
          </div>
        </div>

        {props.isUnlocked && props.userAchievement && (
          <div className='mt-3 pt-2 border-t border-slate-700/30 flex items-center justify-between'>
            <span className='text-[10px] sm:text-xs text-indigo-400 font-black uppercase tracking-widest'>
              {props.t('profile.unlocked', 'profile')}
            </span>
            <span className='text-[10px] sm:text-xs text-slate-500 font-bold'>
              {new Date(props.userAchievement.unlockedAt).toLocaleDateString()}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function StatsOverview(props: {
  t: (key: string, namespace: string) => string;
  unlockedCount: number;
  totalCount: number;
  totalPoints: number;
  progress: number;
}) {
  return (
    <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6'>
      <Card className='bg-gradient-to-br from-indigo-900/40 to-slate-900 border-indigo-500/30 overflow-hidden relative group'>
        <div className='absolute top-0 right-0 p-2 sm:p-4 opacity-10 group-hover:opacity-20 transition-opacity'>
          <Trophy className='w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16 text-indigo-400' />
        </div>
        <CardHeader className='pb-1 sm:pb-2 p-3 sm:p-4 md:p-6'>
          <CardTitle className='text-[10px] sm:text-xs md:text-sm font-medium text-indigo-300 flex items-center gap-1.5 sm:gap-2 uppercase tracking-wider'>
            <Trophy className='w-3 h-3 sm:w-4 sm:h-4' />
            {props.t('profile.achievements', 'profile')}
          </CardTitle>
        </CardHeader>
        <CardContent className='p-3 sm:p-4 md:p-6 pt-0'>
          <div className='text-xl sm:text-2xl md:text-3xl font-black text-white mb-1.5 sm:mb-2'>
            {props.unlockedCount} / {props.totalCount}
          </div>
          <div className='w-full bg-slate-800 h-1.5 sm:h-2 rounded-full overflow-hidden'>
            <div
              className='h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500'
              style={{
                width: `${props.progress}%`,
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Card className='bg-gradient-to-br from-yellow-900/40 to-slate-900 border-yellow-500/30 overflow-hidden relative group'>
        <div className='absolute top-0 right-0 p-2 sm:p-4 opacity-10 group-hover:opacity-20 transition-opacity'>
          <Coins className='w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16 text-yellow-400' />
        </div>
        <CardHeader className='pb-1 sm:pb-2 p-3 sm:p-4 md:p-6'>
          <CardTitle className='text-[10px] sm:text-xs md:text-sm font-medium text-yellow-300 flex items-center gap-1.5 sm:gap-2 uppercase tracking-wider'>
            <Coins className='w-3 h-3 sm:w-4 sm:h-4' />
            {props.t('profile.points', 'profile')}
          </CardTitle>
        </CardHeader>
        <CardContent className='p-3 sm:p-4 md:p-6 pt-0'>
          <div className='text-xl sm:text-2xl md:text-3xl font-black text-white mb-0.5 sm:mb-1'>
            {props.totalPoints.toLocaleString()}
          </div>
          <p className='text-[10px] sm:text-xs text-yellow-500/70 font-medium'>
            {props.t('profile.totalAccumulated', 'profile')}
          </p>
        </CardContent>
      </Card>

      <Card className='bg-gradient-to-br from-purple-900/40 to-slate-900 border-purple-500/30 overflow-hidden relative group sm:col-span-2 lg:col-span-1'>
        <div className='absolute top-0 right-0 p-2 sm:p-4 opacity-10 group-hover:opacity-20 transition-opacity'>
          <Star className='w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16 text-purple-400' />
        </div>
        <CardHeader className='pb-1 sm:pb-2 p-3 sm:p-4 md:p-6'>
          <CardTitle className='text-[10px] sm:text-xs md:text-sm font-medium text-purple-300 flex items-center gap-1.5 sm:gap-2 uppercase tracking-wider'>
            <Star className='w-3 h-3 sm:w-4 sm:h-4' />
            {props.t('profile.progress', 'profile')}
          </CardTitle>
        </CardHeader>
        <CardContent className='p-3 sm:p-4 md:p-6 pt-0'>
          <div className='text-xl sm:text-2xl md:text-3xl font-black text-white mb-0.5 sm:mb-1'>
            {props.progress.toFixed(1)}%
          </div>
          <p className='text-[10px] sm:text-xs text-purple-500/70 font-medium'>
            {props.t('profile.progressCompleted', 'profile')}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export function AchievementsDisplay() {
  const {
    achievements,
    userAchievements,
    userPoints,
    loading,
    isAuthenticated,
    refreshAchievements,
  } = useAchievements();
  const { t } = useIntl();
  const [isValidating, setIsValidating] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  const handleValidate = async () => {
    setIsValidating(true);
    try {
      const response = await fetch('/api/user-achievements/validate', {
        method: 'POST',
      });
      const result = await response.json();

      if (result.success) {
        if (result.data.count > 0) {
          toast.success(
            t('profile.messages.newUnlocked', 'profile', {
              count: result.data.count.toString(),
            })
          );
          await refreshAchievements();
        } else {
          toast.info(t('profile.messages.alreadyUpdated', 'profile'));
        }
      }
    } catch (error) {
      console.error('Error validating achievements:', error);
      toast.error(t('profile.messages.validationError', 'profile'));
    } finally {
      setIsValidating(false);
    }
  };

  if (loading) {
    return (
      <div className='space-y-4'>
        <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className='h-24' />
          ))}
        </div>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className='h-32' />
          ))}
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Card className='bg-slate-900 border-indigo-500/20'>
        <CardContent className='p-12 text-center'>
          <div className='w-20 h-20 bg-indigo-500/10 rounded-full flex items-center justify-center mx-auto mb-6'>
            <Lock className='w-10 h-10 text-indigo-400' />
          </div>
          <h3 className='text-xl font-bold mb-2'>
            {t('profile.signInToView', 'profile')}
          </h3>
          <p className='text-slate-400'>
            {t('profile.messages.loginRequiredDesc', 'profile')}
          </p>
        </CardContent>
      </Card>
    );
  }

  const unlockedAchievementIds = new Set(
    userAchievements.map(ua => ua.achievementId)
  );
  const totalPoints = userPoints?.totalPoints || 0;
  const unlockedCount = userAchievements.length;
  const totalCount = achievements.length;
  const progress = totalCount > 0 ? (unlockedCount / totalCount) * 100 : 0;

  // Trophies - Rare and Legendary achievements
  const trophyAchievements = achievements.filter(
    a => a.rarity === 'epic' || a.rarity === 'legendary'
  );
  const unlockedTrophiesCount = trophyAchievements.filter(a =>
    unlockedAchievementIds.has(a.id)
  ).length;

  const filteredAchievements = achievements.filter(a => {
    if (activeTab === 'unlocked') return unlockedAchievementIds.has(a.id);
    if (activeTab === 'locked') return !unlockedAchievementIds.has(a.id);
    if (activeTab === 'trophies')
      return a.rarity === 'epic' || a.rarity === 'legendary';
    return true;
  });

  const totalPages = Math.ceil(filteredAchievements.length / itemsPerPage);
  const paginatedAchievements = filteredAchievements.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    setCurrentPage(1);
  };

  return (
    <div className='space-y-6 sm:space-y-8'>
      {/* Stats Overview */}
      <StatsOverview
        t={t}
        unlockedCount={unlockedCount}
        totalCount={totalCount}
        progress={progress}
        totalPoints={totalPoints}
      ></StatsOverview>

      {/* Trophy Case (Horizontal Scroll if many) */}
      <TrophyCase
        t={t}
        isValidating={isValidating}
        handleValidate={handleValidate}
        has={id => unlockedAchievementIds.has(id)}
        trophyAchievements={trophyAchievements}
        unlockedTrophiesCount={unlockedTrophiesCount}
      ></TrophyCase>

      <Tabs
        defaultValue='all'
        value={activeTab}
        onValueChange={handleTabChange}
      >
        <div className='flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4 sm:mb-6'>
          <TabsList className='w-full sm:w-auto bg-slate-900/80 border border-slate-800 h-auto sm:h-12 p-1 grid grid-cols-2 sm:flex sm:flex-row gap-1 rounded-xl backdrop-blur-sm'>
            <TabsTrigger
              value='all'
              className='px-2 sm:px-4 py-2 text-xs sm:text-sm font-bold rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-600 data-[state=active]:to-indigo-500 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-indigo-500/25 transition-all duration-300'
            >
              <span className='truncate'>{t('profile.all', 'profile')}</span>
              <span className='ml-1 text-[10px] sm:text-xs opacity-80'>
                ({achievements.length})
              </span>
            </TabsTrigger>
            <TabsTrigger
              value='unlocked'
              className='px-2 sm:px-4 py-2 text-xs sm:text-sm font-bold rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-600 data-[state=active]:to-emerald-500 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-emerald-500/25 transition-all duration-300'
            >
              <span className='truncate'>
                {t('profile.unlocked', 'profile')}
              </span>
              <span className='ml-1 text-[10px] sm:text-xs opacity-80'>
                ({unlockedCount})
              </span>
            </TabsTrigger>
            <TabsTrigger
              value='locked'
              className='px-2 sm:px-4 py-2 text-xs sm:text-sm font-bold rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-slate-600 data-[state=active]:to-slate-500 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-slate-500/25 transition-all duration-300'
            >
              <span className='truncate'>{t('profile.locked', 'profile')}</span>
              <span className='ml-1 text-[10px] sm:text-xs opacity-80'>
                ({totalCount - unlockedCount})
              </span>
            </TabsTrigger>
            <TabsTrigger
              value='trophies'
              className='px-2 sm:px-4 py-2 text-xs sm:text-sm font-bold rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-600 data-[state=active]:to-yellow-500 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-amber-500/25 transition-all duration-300'
            >
              <Trophy className='w-3 h-3 sm:w-4 sm:h-4 mr-1' />
              <span className='truncate'>
                {t('profile.trophies', 'profile')}
              </span>
              <span className='ml-1 text-[10px] sm:text-xs opacity-80'>
                ({trophyAchievements.length})
              </span>
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value={activeTab} className='space-y-4 sm:space-y-6'>
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4'>
            {paginatedAchievements.map(achievement => {
              const isUnlocked = unlockedAchievementIds.has(achievement.id);
              const userAchievement = userAchievements.find(
                ua => ua.achievementId === achievement.id
              );

              return (
                <ContentCard
                  key={achievement.id}
                  isUnlocked={isUnlocked}
                  userAchievement={userAchievement}
                  t={t}
                  achievement={achievement}
                  rarityColor={rarityColors[achievement.rarity]}
                ></ContentCard>
              );
            })}
          </div>

          {paginatedAchievements.length === 0 && (
            <div className='flex flex-col items-center justify-center py-12 sm:py-16 text-center'>
              <div className='w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-slate-800/50 flex items-center justify-center mb-4'>
                <Trophy className='w-8 h-8 sm:w-10 sm:h-10 text-slate-600' />
              </div>
              <p className='text-slate-400 text-sm sm:text-base font-medium'>
                {t('profile.noAchievements', 'profile')}
              </p>
            </div>
          )}

          {totalPages > 1 && (
            <div className='pt-6 sm:pt-8'>
              <Pagination>
                <PaginationContent className='flex-wrap gap-1 sm:gap-2'>
                  <PaginationItem>
                    <PaginationPrevious
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      className='cursor-pointer bg-slate-900/80 border-slate-700 hover:bg-slate-800 hover:border-slate-600 transition-all duration-200 text-xs sm:text-sm px-2 sm:px-4'
                    >
                      <span className='hidden sm:inline'>
                        {t('profile.previous', 'profile')}
                      </span>
                      <span className='sm:hidden'>←</span>
                    </PaginationPrevious>
                  </PaginationItem>

                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum = i + 1;
                    if (totalPages > 5 && currentPage > 3) {
                      pageNum = Math.min(
                        currentPage - 2 + i,
                        totalPages - 4 + i
                      );
                    }

                    return (
                      <PaginationItem key={pageNum}>
                        <PaginationLink
                          isActive={currentPage === pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className='cursor-pointer w-8 h-8 sm:w-10 sm:h-10 text-xs sm:text-sm font-bold transition-all duration-200 data-[active=true]:bg-gradient-to-r data-[active=true]:from-indigo-600 data-[active=true]:to-indigo-500 data-[active=true]:shadow-lg data-[active=true]:shadow-indigo-500/25'
                        >
                          {pageNum}
                        </PaginationLink>
                      </PaginationItem>
                    );
                  })}

                  {totalPages > 5 && currentPage < totalPages - 2 && (
                    <PaginationItem>
                      <span className='px-1 sm:px-2 text-slate-500'>...</span>
                    </PaginationItem>
                  )}

                  <PaginationItem>
                    <PaginationNext
                      onClick={() =>
                        setCurrentPage(p => Math.min(totalPages, p + 1))
                      }
                      className='cursor-pointer bg-slate-900/80 border-slate-700 hover:bg-slate-800 hover:border-slate-600 transition-all duration-200 text-xs sm:text-sm px-2 sm:px-4'
                    >
                      <span className='hidden sm:inline'>
                        {t('profile.next', 'profile')}
                      </span>
                      <span className='sm:hidden'>→</span>
                    </PaginationNext>
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
