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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAchievements } from '@/hooks/use-achievements';
import { useIntl } from '@/providers/IntlProvider';
import { Coins, Lock, RefreshCw, Star, Trophy } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

const rarityColors: Record<string, string> = {
  common: 'bg-gray-500 text-white',
  rare: 'bg-blue-500 text-white',
  epic: 'bg-purple-500 text-white',
  legendary: 'bg-yellow-500 text-black',
};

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
          toast.success(`${result.data.count} novas conquistas desbloqueadas!`);
          await refreshAchievements();
        } else {
          toast.info('Suas conquistas já estão atualizadas.');
        }
      }
    } catch (error) {
      console.error('Error validating achievements:', error);
      toast.error('Erro ao validar conquistas.');
    } finally {
      setIsValidating(false);
    }
  };

  if (loading) {
    return (
      <div className='space-y-4'>
        <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
          {[1, 2, 3].map(i => (
            <div
              key={i}
              className='h-24 bg-slate-800/50 rounded-xl animate-pulse'
            ></div>
          ))}
        </div>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div
              key={i}
              className='h-32 bg-slate-800/50 rounded-xl animate-pulse'
            ></div>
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
            Faça login para começar a colecionar conquistas e ganhar recompensas
            exclusivas!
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
    <div className='space-y-8'>
      {/* Stats Overview */}
      <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
        <Card className='bg-gradient-to-br from-indigo-900/40 to-slate-900 border-indigo-500/30 overflow-hidden relative group'>
          <div className='absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity'>
            <Trophy className='w-16 h-16 text-indigo-400' />
          </div>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium text-indigo-300 flex items-center gap-2 uppercase tracking-wider'>
              <Trophy className='w-4 h-4' />
              {t('profile.achievements', 'profile')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-3xl font-black text-white mb-2'>
              {unlockedCount} / {totalCount}
            </div>
            <div className='w-full bg-slate-800 h-2 rounded-full overflow-hidden'>
              <div
                className='h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500'
                style={{ width: `${progress}%` }}
              />
            </div>
          </CardContent>
        </Card>

        <Card className='bg-gradient-to-br from-yellow-900/40 to-slate-900 border-yellow-500/30 overflow-hidden relative group'>
          <div className='absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity'>
            <Coins className='w-16 h-16 text-yellow-400' />
          </div>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium text-yellow-300 flex items-center gap-2 uppercase tracking-wider'>
              <Coins className='w-4 h-4' />
              {t('profile.points', 'profile')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-3xl font-black text-white mb-1'>
              {totalPoints.toLocaleString()}
            </div>
            <p className='text-xs text-yellow-500/70 font-medium'>
              {t('profile.totalAccumulated', 'profile')}
            </p>
          </CardContent>
        </Card>

        <Card className='bg-gradient-to-br from-purple-900/40 to-slate-900 border-purple-500/30 overflow-hidden relative group'>
          <div className='absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity'>
            <Star className='w-16 h-16 text-purple-400' />
          </div>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium text-purple-300 flex items-center gap-2 uppercase tracking-wider'>
              <Star className='w-4 h-4' />
              {t('profile.progress', 'profile')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-3xl font-black text-white mb-1'>
              {progress.toFixed(1)}%
            </div>
            <p className='text-xs text-purple-500/70 font-medium'>
              {t('profile.progressCompleted', 'profile')}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Trophy Case (Horizontal Scroll if many) */}
      <section>
        <div className='flex items-center justify-between mb-4'>
          <h3 className='text-xl font-bold flex items-center gap-2'>
            <Trophy className='w-6 h-6 text-yellow-500' />
            {t('profile.trophies', 'profile')} ({unlockedTrophiesCount}/
            {trophyAchievements.length})
          </h3>

          <Button
            variant='outline'
            size='sm'
            onClick={handleValidate}
            disabled={isValidating}
            className='border-indigo-500/30 bg-indigo-500/5 hover:bg-indigo-500/10 text-indigo-400 gap-2 font-bold'
          >
            <RefreshCw
              className={`w-4 h-4 ${isValidating ? 'animate-spin' : ''}`}
            />
            {isValidating ? 'Sincronizando...' : 'Sincronizar Conquistas'}
          </Button>
        </div>

        <div className='grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4'>
          {trophyAchievements.map(trophy => {
            const isUnlocked = unlockedAchievementIds.has(trophy.id);
            return (
              <div
                key={trophy.id}
                className={`relative group aspect-square rounded-2xl border flex flex-col items-center justify-center p-4 transition-all duration-300 ${
                  isUnlocked
                    ? 'bg-gradient-to-b from-slate-800 to-slate-900 border-yellow-500/40 shadow-lg shadow-yellow-500/10 cursor-help'
                    : 'bg-slate-900/50 border-slate-800 grayscale opacity-60'
                }`}
                title={trophy.name + ': ' + trophy.description}
              >
                <div
                  className={`text-4xl mb-2 transition-transform duration-300 ${isUnlocked ? 'group-hover:scale-110 drop-shadow-[0_0_10px_rgba(234,179,8,0.5)]' : ''}`}
                >
                  {isUnlocked ? trophy.icon : '🔒'}
                </div>
                <div
                  className={`text-[10px] font-black uppercase tracking-widest text-center leading-tight ${isUnlocked ? 'text-yellow-400' : 'text-slate-500'}`}
                >
                  {trophy.name}
                </div>
                {isUnlocked && (
                  <Badge className='absolute -top-2 -right-2 bg-yellow-500 text-black text-[8px] font-black h-5 w-5 rounded-full flex items-center justify-center border-2 border-slate-900 shadow-xl'>
                    !
                  </Badge>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <Tabs
        defaultValue='all'
        value={activeTab}
        onValueChange={handleTabChange}
      >
        <div className='flex items-center justify-between mb-6'>
          <TabsList className='bg-slate-900 border border-slate-800 h-11 p-1'>
            <TabsTrigger
              value='all'
              className='px-4 font-bold data-[state=active]:bg-indigo-600 data-[state=active]:text-white'
            >
              {t('profile.all', 'profile')} ({achievements.length})
            </TabsTrigger>
            <TabsTrigger
              value='unlocked'
              className='px-4 font-bold data-[state=active]:bg-green-600 data-[state=active]:text-white'
            >
              {t('profile.unlocked', 'profile')} ({unlockedCount})
            </TabsTrigger>
            <TabsTrigger
              value='locked'
              className='px-4 font-bold data-[state=active]:bg-slate-700 data-[state=active]:text-white'
            >
              {t('profile.locked', 'profile')} ({totalCount - unlockedCount})
            </TabsTrigger>
            <TabsTrigger
              value='trophies'
              className='px-4 font-bold data-[state=active]:bg-yellow-600 data-[state=active]:text-white'
            >
              {t('profile.trophies', 'profile')} ({trophyAchievements.length})
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value={activeTab} className='space-y-6'>
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'>
            {paginatedAchievements.map(achievement => {
              const isUnlocked = unlockedAchievementIds.has(achievement.id);
              const userAchievement = userAchievements.find(
                ua => ua.achievementId === achievement.id
              );

              return (
                <Card
                  key={achievement.id}
                  className={`group relative overflow-hidden transition-all duration-300 border-slate-800 hover:border-slate-700 hover:shadow-xl hover:shadow-indigo-500/5 ${
                    isUnlocked
                      ? 'bg-slate-800/20'
                      : 'bg-slate-900/40 opacity-60 border-dashed'
                  }`}
                >
                  <CardHeader className='pb-3'>
                    <div className='flex items-center justify-between mb-2'>
                      <div
                        className={`text-4xl transition-transform duration-300 ${isUnlocked ? 'group-hover:scale-110 drop-shadow-[0_0_8px_rgba(255,255,255,0.2)]' : 'grayscale filter contrast-50'}`}
                      >
                        {achievement.icon}
                      </div>
                      <Badge
                        className={`${rarityColors[achievement.rarity]} text-[10px] py-0.5 px-2 uppercase font-black tracking-tighter rounded-full`}
                      >
                        {achievement.rarity}
                      </Badge>
                    </div>
                    <CardTitle
                      className={`text-base font-bold tracking-tight transition-colors ${isUnlocked ? 'text-white' : 'text-slate-500'}`}
                    >
                      {achievement.name}
                    </CardTitle>
                  </CardHeader>

                  <CardContent className='pt-0'>
                    <p className='text-xs text-slate-400 mb-4 line-clamp-2 min-h-[2rem] font-medium leading-relaxed'>
                      {achievement.description}
                    </p>

                    <div className='flex items-center justify-between text-[10px]'>
                      <div className='flex items-center gap-1.5 text-slate-500 bg-slate-800/80 px-2 py-1 rounded-full border border-slate-700/50'>
                        <Lock className='w-3 h-3' />
                        <span className='font-bold uppercase tracking-tighter'>
                          {achievement.requirements.value.toLocaleString()}{' '}
                          {achievement.requirements.type.replace('_', ' ')}
                        </span>
                      </div>
                      <div className='flex items-center gap-1 font-black text-yellow-500 bg-yellow-500/5 px-2 py-1 rounded-full border border-yellow-500/20'>
                        <Coins className='w-3 h-3' />+{achievement.pointsReward}
                      </div>
                    </div>

                    {isUnlocked && userAchievement && (
                      <div className='mt-4 pt-3 border-t border-slate-700/30 flex items-center justify-between'>
                        <span className='text-[9px] text-indigo-400 font-black uppercase tracking-widest'>
                          {t('profile.unlocked', 'profile')}
                        </span>
                        <span className='text-[9px] text-slate-500 font-bold'>
                          {new Date(
                            userAchievement.unlockedAt
                          ).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className='pt-8'>
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      className='cursor-pointer bg-slate-900 border-slate-800'
                    >
                      <span>{t('profile.previous', 'profile')}</span>
                    </PaginationPrevious>
                  </PaginationItem>

                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum = i + 1;
                    // Sliding window logic for pagination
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
                          className='cursor-pointer'
                        >
                          {pageNum}
                        </PaginationLink>
                      </PaginationItem>
                    );
                  })}

                  {totalPages > 5 && currentPage < totalPages - 2 && (
                    <PaginationItem>
                      <span className='px-2'>...</span>
                    </PaginationItem>
                  )}

                  <PaginationItem>
                    <PaginationNext
                      onClick={() =>
                        setCurrentPage(p => Math.min(totalPages, p + 1))
                      }
                      className='cursor-pointer bg-slate-900 border-slate-800'
                    >
                      <span>{t('profile.next', 'profile')}</span>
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
