'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Music } from '@/lib/types/collections';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { useIntl } from '@/providers/IntlProvider';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Clock, Play, Star, Target } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { TabLayout } from './shared/TabLayout';
import { TabSearchHeader } from './shared/TabSearchHeader';
import {
  containerVariants,
  hoverVariants,
  itemVariants,
} from './shared/tab-motion-variants';

interface WeeklyTabProps {
  onStartPreloaded: (music: Music, difficulty: Difficulty) => void;
}

export function WeeklyTab({ onStartPreloaded }: WeeklyTabProps) {
  const { data: session } = useSession();
  const shouldReduceMotion = useReducedMotion();
  const { t } = useIntl();
  const [weeklyMusic, setWeeklyMusic] = useState<Music[]>([]);
  const [loading, setLoading] = useState(true);
  const [difficulties, setDifficulties] = useState<Map<string, Difficulty>>(
    new Map()
  );
  const [songStats, setSongStats] = useState<Record<string, any>>({});
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    let isMounted = true;

    const fetchWeeklyMusic = async () => {
      if (!isMounted) return;

      setLoading(true);
      try {
        const response = await fetch(
          '/api/musics?limit=2&period=weekly&includeSeasons=true'
        );
        if (response.ok && isMounted) {
          const allMusic = await response.json();
          if (Array.isArray(allMusic)) {
            const music = allMusic.slice(0, 2);
            setWeeklyMusic(music);

            const initialDifficulties = new Map();
            music.forEach((m: Music) => {
              initialDifficulties.set(m.songId, 'medium' as Difficulty);
            });
            setDifficulties(initialDifficulties);
          }
        }
      } catch (error) {
        console.error('Failed to fetch weekly music', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchWeeklyMusic();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const fetchUserSongStats = async () => {
      if (!session?.user?.email || weeklyMusic.length === 0) return;

      try {
        const statsPromises = weeklyMusic.map(async song => {
          try {
            const res = await fetch(
              `/api/user-song-stats?songId=${encodeURIComponent(song.songId)}`
            );
            if (res.ok) {
              const data = await res.json();
              return { songId: song.songId, stats: data };
            }
          } catch (error) {
            console.error(
              `Failed to fetch stats for song ${song.songId}:`,
              error
            );
          }
          return { songId: song.songId, stats: null };
        });

        const results = await Promise.all(statsPromises);
        const statsMap = results.reduce(
          (acc, { songId, stats }) => {
            if (stats) {
              acc[songId] = stats;
            }
            return acc;
          },
          {} as Record<string, any>
        );

        setSongStats(statsMap);
      } catch (error) {
        console.error('Failed to fetch user song stats:', error);
      }
    };

    fetchUserSongStats();
  }, [session, session?.user?.email, weeklyMusic]);

  const updateDifficulty = (songId: string, difficulty: Difficulty) => {
    setDifficulties(prev => new Map(prev).set(songId, difficulty));
  };

  const filteredMusic = useMemo(() => {
    return weeklyMusic.filter(music => {
      const matchesSearch =
        music.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        music.artist.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    });
  }, [weeklyMusic, searchTerm]);

  const clearFilters = useCallback(() => {
    setSearchTerm('');
  }, []);

  const hasActiveFilters = searchTerm;

  if (loading) {
    return (
      <div className='relative h-full flex flex-col'>
        <div className='absolute inset-0 bg-slate-900/85 -z-20' />
        <div className='relative z-10 flex flex-col h-full mt-4 sm:mt-6'>
          <div className='flex-1 overflow-y-auto min-h-0 px-3 sm:px-6'>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4 pb-10 pt-10'>
              <Skeleton className='h-64 w-full' />
              <Skeleton className='h-64 w-full' />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <TabLayout
      showBackground
      header={
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: shouldReduceMotion ? 0.1 : 0.4,
            ease: 'easeOut',
          }}
        >
          <TabSearchHeader
            searchValue={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder={t('page.search', 'weekly')}
            filterPanelContent={null}
            onClearFilters={clearFilters}
            hasActiveFilters={hasActiveFilters}
            clearButtonLabel={t('page.clear', 'weekly')}
            activeFiltersLabel={t('page.activeFilters', 'weekly')}
            countLabel={
              <>
                <span className='font-medium text-white'>
                  {filteredMusic.length}
                </span>{' '}
                {filteredMusic.length === 1
                  ? t('stats.music', 'weekly')
                  : t('stats.musics', 'weekly')}{' '}
                {filteredMusic.length === 1
                  ? t('stats.found', 'weekly')
                  : t('stats.foundPlural', 'weekly')}
              </>
            }
            shouldReduceMotion={!!shouldReduceMotion}
          />
        </motion.div>
      }
    >
      <motion.div
        variants={containerVariants(!!shouldReduceMotion)}
        initial='hidden'
        animate='show'
        className='grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 pb-10 pt-10'
      >
            {filteredMusic.map(music => (
              <motion.div
                key={music.songId}
                variants={itemVariants(!!shouldReduceMotion)}
                whileHover={shouldReduceMotion ? {} : 'hover'}
                whileTap={shouldReduceMotion ? {} : 'tap'}
                className='will-change-transform'
              >
                <motion.div variants={hoverVariants}>
                  <Card className='bg-slate-800/50 border-slate-700 transition-all duration-300 hover:shadow-lg cursor-pointer group'>
                    <CardHeader className='pb-3'>
                      <div className='flex items-center justify-between'>
                        <CardTitle
                          className='flex items-center gap-3 text-base truncate'
                          title={music.title}
                        >
                          <Star className='h-5 w-5 text-yellow-400' />
                          {music.title}
                        </CardTitle>
                        <Badge className='bg-orange-500/20 text-orange-300 border-orange-500/30 text-xs'>
                          {music.difficulty}
                        </Badge>
                      </div>
                      <p className='text-xs text-slate-400 mt-1'>
                        {t('music.by', 'weekly')} {music.artist}
                      </p>
                      {music.season && (
                        <p className='text-xs text-purple-300 mt-1'>
                          {t('music.season', 'weekly')} {music.season.name}
                        </p>
                      )}
                    </CardHeader>

                    <CardContent className='space-y-4'>
                      <div className='space-y-3'>
                        <Label className='text-sm font-medium text-orange-300 flex items-center gap-2'>
                          <Target className='w-4 h-4' />
                          {t('music.difficulty', 'weekly')}
                        </Label>
                        <div className='grid grid-cols-3 gap-2'>
                          <Button
                            variant={
                              difficulties.get(music.songId) === 'easy'
                                ? 'default'
                                : 'outline'
                            }
                            size='sm'
                            onClick={() =>
                              updateDifficulty(music.songId, 'easy')
                            }
                            className={`h-12 text-xs font-medium transition-all duration-300 ${
                              difficulties.get(music.songId) === 'easy'
                                ? 'bg-gradient-to-br from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white border-0 shadow-lg shadow-emerald-500/25'
                                : 'bg-slate-800/50 border-slate-600/50 text-emerald-300 hover:bg-emerald-600/20 hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/10'
                            }`}
                          >
                            <div className='flex flex-col items-center gap-1'>
                              <div className='w-1.5 h-1.5 rounded-full bg-current'></div>
                              <span className='font-semibold text-xs'>
                                Easy
                              </span>
                            </div>
                          </Button>
                          <Button
                            variant={
                              difficulties.get(music.songId) === 'medium'
                                ? 'default'
                                : 'outline'
                            }
                            size='sm'
                            onClick={() =>
                              updateDifficulty(music.songId, 'medium')
                            }
                            className={`h-12 text-xs font-medium transition-all duration-300 ${
                              difficulties.get(music.songId) === 'medium'
                                ? 'bg-gradient-to-br from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white border-0 shadow-lg shadow-blue-500/25'
                                : 'bg-slate-800/50 border-slate-600/50 text-blue-300 hover:bg-blue-600/20 hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/10'
                            }`}
                          >
                            <div className='flex flex-col items-center gap-1'>
                              <div className='w-1.5 h-1.5 rounded-full bg-current'></div>
                              <span className='font-semibold text-xs'>
                                Medium
                              </span>
                            </div>
                          </Button>
                          <Button
                            variant={
                              difficulties.get(music.songId) === 'hard'
                                ? 'default'
                                : 'outline'
                            }
                            size='sm'
                            onClick={() =>
                              updateDifficulty(music.songId, 'hard')
                            }
                            className={`h-12 text-xs font-medium transition-all duration-300 ${
                              difficulties.get(music.songId) === 'hard'
                                ? 'bg-gradient-to-br from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white border-0 shadow-lg shadow-red-500/25'
                                : 'bg-slate-800/50 border-slate-600/50 text-red-300 hover:bg-red-600/20 hover:border-red-500/50 hover:shadow-lg hover:shadow-red-500/10'
                            }`}
                          >
                            <div className='flex flex-col items-center gap-1'>
                              <div className='w-1.5 h-1.5 rounded-full bg-current'></div>
                              <span className='font-semibold text-xs'>
                                Hard
                              </span>
                            </div>
                          </Button>
                        </div>
                      </div>

                      <div className='space-y-2'>
                        <p className='text-xs font-medium text-orange-300'>
                          {t('bonus.title', 'weekly')}
                        </p>
                        <Badge
                          variant='outline'
                          className='text-xs border-orange-500/30 bg-orange-950/30 text-orange-300'
                        >
                          {t('bonus.xpBonus', 'weekly')}
                        </Badge>
                      </div>

                      {session?.user && songStats[music.songId]?.hasPlayed && (
                        <div className='space-y-2'>
                          <p className='text-xs font-medium text-orange-300'>
                            {t('results.title', 'weekly')}
                          </p>
                          <div className='grid grid-cols-3 gap-1'>
                            <div className='text-center p-1 bg-slate-700/40 rounded text-xs'>
                              <div className='font-bold text-indigo-300'>
                                {(
                                  songStats[music.songId].bestScore / 1000
                                ).toFixed(0)}
                                k
                              </div>
                              <div className='text-slate-400'>
                                {t('results.score', 'weekly')}
                              </div>
                            </div>
                            <div className='text-center p-1 bg-slate-700/40 rounded text-xs'>
                              <div className='font-bold text-green-300'>
                                {songStats[music.songId].bestAccuracy.toFixed(
                                  1
                                )}
                                %
                              </div>
                              <div className='text-slate-400'>
                                {t('results.accuracy', 'weekly')}
                              </div>
                            </div>
                            <div className='text-center p-1 bg-slate-700/40 rounded text-xs'>
                              <div className='font-bold text-yellow-300'>
                                {songStats[music.songId].bestRank}
                              </div>
                              <div className='text-slate-400'>
                                {t('results.rank', 'weekly')}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className='flex items-center gap-2 text-xs text-slate-400'>
                        <Clock className='w-4 h-4' />
                        <span>
                          {session?.user && songStats[music.songId]?.hasPlayed
                            ? t('playInfo.playedTimes', 'weekly').replace(
                                '{times}',
                                songStats[music.songId].totalPlays.toString()
                              )
                            : t('playInfo.playedMany', 'weekly')}
                        </span>
                      </div>

                      <Button
                        onClick={() =>
                          onStartPreloaded(
                            music,
                            difficulties.get(music.songId) || 'medium'
                          )
                        }
                        className='w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white transition-all duration-300 text-sm'
                      >
                        <Play className='mr-2 h-4 w-4' />
                        {t('actions.playNow', 'weekly')}
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              </motion.div>
            ))}
      </motion.div>
    </TabLayout>
  );
}
