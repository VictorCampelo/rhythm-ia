'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Music as MusicType, Season } from '@/lib/types/collections';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { useIntl } from '@/providers/IntlProvider';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Crown,
  Filter,
  Gift,
  Loader2,
  Music,
  Play,
  Search,
  X,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';

interface SeasonsTabProps {
  onStartPreloaded?: (music: MusicType, difficulty: Difficulty) => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 20,
    scale: 0.95,
  },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 25,
    },
  },
};

const hoverVariants = {
  hover: {
    y: -6,
    scale: 1.03,
    transition: {
      type: 'spring',
      stiffness: 400,
      damping: 20,
    },
  },
  tap: {
    scale: 0.97,
    transition: {
      type: 'spring',
      stiffness: 600,
      damping: 30,
    },
  },
};

export function SeasonsTab({ onStartPreloaded }: SeasonsTabProps) {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const { t } = useIntl();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [musics, setMusics] = useState<MusicType[]>([]);
  const [seasons, setSeasons] = useState<Season[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [musicRes, seasonsRes] = await Promise.all([
          fetch('/api/musics?includeSeasons=true'),
          fetch('/api/seasons'),
        ]);

        const musicData = await musicRes.json();
        const seasonsData = await seasonsRes.json();

        setMusics(Array.isArray(musicData) ? musicData : []);
        setSeasons(Array.isArray(seasonsData) ? seasonsData : []);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredSeasons = useMemo(() => {
    return seasons.filter(season => {
      const matchesSearch =
        season.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        season.theme.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus =
        selectedStatus === 'all' ||
        (selectedStatus === 'active' && season.isActive) ||
        (selectedStatus === 'completed' && !season.isActive);
      return matchesSearch && matchesStatus;
    });
  }, [seasons, searchTerm, selectedStatus]);

  const getSeasonMusic = useCallback(
    (seasonId: string) => {
      return musics.filter(music => music.seasonId === seasonId);
    },
    [musics]
  );

  const clearFilters = useCallback(() => {
    setSearchTerm('');
    setSelectedStatus('all');
  }, []);

  const hasActiveFilters = searchTerm || selectedStatus !== 'all';

  const handleStartPreloaded = (music: MusicType, difficulty: Difficulty) => {
    if (onStartPreloaded) {
      onStartPreloaded(music, difficulty);
    } else {
      const baseJsonUrl = music.jsonUrl.replace('.json', '');
      const jsonUrlWithDifficulty = `${baseJsonUrl}-${difficulty}.json`;

      const params = new URLSearchParams({
        songId: music.songId,
        title: music.title,
        artist: music.artist,
        musicUrl: music.musicUrl,
        imageUrl: music.imageUrl,
        jsonUrl: jsonUrlWithDifficulty,
        difficulty: difficulty,
      });
      router.push(`/game?${params.toString()}`);
    }
  };

  if (loading) {
    return (
      <div className='relative h-full flex flex-col'>
        <div className='absolute inset-0 bg-slate-900/85 -z-20' />
        <div className='relative z-10 flex-1 flex items-center justify-center'>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className='flex flex-col items-center gap-4'
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            >
              <Loader2 className='w-8 h-8 text-indigo-400' />
            </motion.div>
            <p className='text-slate-300 text-sm'>
              {t('seasons.page.loading', 'seasons')}
            </p>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className='relative h-full flex flex-col'>
      <div className='absolute inset-0 bg-slate-900/85 -z-20' />

      <div className='relative z-10 flex flex-col h-full mt-4 sm:mt-6'>
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: shouldReduceMotion ? 0.1 : 0.4,
            ease: 'easeOut',
          }}
          className='flex-shrink-0 space-y-3 sm:space-y-4 mb-3 sm:mb-4 px-3 sm:px-6'
        >
          <div className='flex flex-col gap-3 sm:gap-4'>
            <div className='relative'>
              <Search className='absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4 sm:w-5 sm:h-5' />
              <input
                type='text'
                placeholder={t('seasons.search.placeholder', 'seasons')}
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className='w-full pl-10 sm:pl-12 pr-12 sm:pr-16 py-2.5 sm:py-3 bg-slate-800/60 backdrop-blur-xl border border-slate-600/50 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-400/20 transition-all duration-200 text-sm'
              />
              <Button
                variant='ghost'
                size='sm'
                onClick={() => setShowFilters(!showFilters)}
                className='absolute right-1.5 sm:right-2 top-1/2 transform -translate-y-1/2 h-7 w-7 sm:h-8 sm:w-8 p-0 hover:bg-slate-700/50 rounded-lg transition-colors duration-200'
              >
                <Filter className='w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400' />
              </Button>
            </div>

            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ opacity: 0, height: 0, y: -10 }}
                  animate={{ opacity: 1, height: 'auto', y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -10 }}
                  transition={{
                    duration: shouldReduceMotion ? 0.1 : 0.25,
                    ease: 'easeInOut',
                  }}
                  className='overflow-hidden'
                >
                  <div className='bg-slate-800/40 backdrop-blur-xl rounded-xl p-3 sm:p-4 border border-slate-600/30'>
                    <div className='flex flex-col gap-2.5 sm:gap-3'>
                      <select
                        value={selectedStatus}
                        onChange={e => setSelectedStatus(e.target.value)}
                        className='w-full px-2.5 sm:px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:border-indigo-400/60 transition-all duration-200 text-sm'
                      >
                        <option value='all' className='bg-slate-800'>
                          {t('seasons.filters.allSeasons', 'seasons')}
                        </option>
                        <option value='active' className='bg-slate-800'>
                          {t('seasons.filters.active', 'seasons')}
                        </option>
                        <option value='completed' className='bg-slate-800'>
                          {t('seasons.filters.completed', 'seasons')}
                        </option>
                      </select>
                      {hasActiveFilters && (
                        <Button
                          variant='outline'
                          size='sm'
                          onClick={clearFilters}
                          className='px-2.5 sm:px-3 py-2 border-slate-600/50 hover:bg-slate-700/50 text-slate-300 hover:text-white text-sm transition-colors duration-200'
                        >
                          <X className='w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2' />
                          {t('seasons.search.clear', 'seasons')}
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: shouldReduceMotion ? 0 : 0.15 }}
              className='flex items-center justify-between'
            >
              <div className='text-slate-400 text-xs sm:text-sm'>
                <span className='font-medium text-white'>
                  {filteredSeasons.length}
                </span>{' '}
                {filteredSeasons.length === 1
                  ? t('seasons.stats.season', 'seasons')
                  : t('seasons.stats.seasons', 'seasons')}{' '}
                {filteredSeasons.length === 1
                  ? t('seasons.stats.found', 'seasons')
                  : t('seasons.stats.foundPlural', 'seasons')}
              </div>
              {hasActiveFilters && (
                <div className='flex items-center gap-1.5 sm:gap-2'>
                  <motion.div
                    className='w-1.5 h-1.5 sm:w-2 sm:h-2 bg-indigo-400 rounded-full'
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                  <span className='text-xs text-indigo-300'>
                    {t('seasons.filters.activeFilters', 'seasons')}
                  </span>
                </div>
              )}
            </motion.div>
          </div>
        </motion.div>

        <div className='flex-1 overflow-y-auto min-h-0 px-3 sm:px-6'>
          <motion.div
            variants={containerVariants}
            initial='hidden'
            animate='show'
            className='grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 pb-10 pt-10'
          >
            {filteredSeasons.map(season => {
              const seasonMusic = getSeasonMusic(season.id);
              return (
                <motion.div
                  key={season.id}
                  variants={itemVariants}
                  whileHover={shouldReduceMotion ? {} : 'hover'}
                  whileTap={shouldReduceMotion ? {} : 'tap'}
                  className='will-change-transform'
                >
                  <motion.div variants={hoverVariants}>
                    <Card
                      className={`h-full transition-all duration-300 hover:shadow-2xl cursor-pointer group backdrop-blur-sm ${
                        season.isActive
                          ? 'border-purple-500/50 bg-gradient-to-br from-purple-900/20 via-slate-800/60 to-pink-900/20 hover:border-purple-400/70 hover:from-purple-900/30 hover:to-pink-900/30'
                          : 'border-slate-700 bg-gradient-to-br from-slate-800/40 via-slate-800/60 to-slate-700/40 hover:border-slate-600/50'
                      }`}
                      onClick={() => router.push(`/seasons/${season.id}`)}
                    >
                      <CardHeader className='pb-4'>
                        <div className='flex items-center justify-between mb-2'>
                          <CardTitle className='flex items-center gap-3 text-lg font-bold'>
                            <div
                              className={`p-2 rounded-full transition-all duration-300 ${
                                season.isActive
                                  ? 'bg-gradient-to-br from-yellow-400 to-orange-500 text-yellow-900 shadow-lg'
                                  : 'bg-slate-700 text-slate-400'
                              }`}
                            >
                              <Crown className='h-5 w-5' />
                            </div>
                            <span className='bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300 bg-clip-text text-transparent'>
                              {season.name}
                            </span>
                          </CardTitle>
                          <Badge
                            variant={season.isActive ? 'default' : 'secondary'}
                            className={`text-xs font-bold px-3 py-1 ${
                              season.isActive
                                ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0 shadow-lg'
                                : 'bg-slate-700 text-slate-300 border-slate-600'
                            }`}
                          >
                            {season.isActive
                              ? t('seasons.season.active', 'seasons')
                              : t('seasons.season.completed', 'seasons')}
                          </Badge>
                        </div>
                        <p className='text-sm text-slate-300 font-medium'>
                          {season.theme}
                        </p>
                      </CardHeader>

                      <CardContent className='space-y-5'>
                        <div className='bg-slate-800/40 rounded-lg p-3'>
                          <div className='mb-3 flex justify-between items-center'>
                            <span className='text-sm font-bold text-white'>
                              {t('seasons.season.progress', 'seasons')}
                            </span>
                            <span className='text-sm font-bold text-indigo-300'>
                              {seasonMusic.length}/{season.totalSongs}
                            </span>
                          </div>
                          <Progress
                            value={
                              (seasonMusic.length / season.totalSongs) * 100
                            }
                            className='h-3 bg-slate-700'
                          />
                          <div className='mt-2 text-xs text-slate-400'>
                            {seasonMusic.length === season.totalSongs
                              ? t('seasons.season.complete', 'seasons')
                              : `${season.totalSongs - seasonMusic.length} ${t('seasons.season.remaining', 'seasons')}`}
                          </div>
                        </div>

                        {seasonMusic.length > 0 && (
                          <div className='bg-slate-800/40 rounded-lg p-3'>
                            <p className='text-sm font-bold text-purple-300 mb-3 flex items-center gap-2'>
                              <Music className='w-4 h-4' />
                              {t('seasons.season.seasonMusic', 'seasons')}
                            </p>
                            <div className='grid grid-cols-1 gap-2'>
                              {seasonMusic.slice(0, 3).map(music => (
                                <div
                                  key={music.songId}
                                  className='flex items-center gap-3 p-2 bg-slate-700/50 rounded-lg text-sm hover:bg-slate-700/70 transition-colors cursor-pointer group'
                                  onClick={e => {
                                    e.stopPropagation();
                                    handleStartPreloaded(music, 'medium');
                                  }}
                                >
                                  <div className='w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center'>
                                    <Music className='w-4 h-4 text-white' />
                                  </div>
                                  <span
                                    className='truncate text-slate-200 font-medium group-hover:text-purple-300 transition-colors'
                                    title={music.title}
                                  >
                                    {music.title}
                                  </span>
                                </div>
                              ))}
                              {seasonMusic.length > 3 && (
                                <div className='text-xs text-slate-400 text-center p-2 bg-slate-700/30 rounded'>
                                  +{seasonMusic.length - 3}{' '}
                                  {t('seasons.season.moreMusic', 'seasons')}
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        <div className='bg-slate-800/40 rounded-lg p-3'>
                          <p className='text-sm font-bold text-purple-300 mb-3 flex items-center gap-2'>
                            <Gift className='w-4 h-4' />
                            {t('seasons.season.rewards', 'seasons')}
                          </p>
                          <div className='flex flex-wrap gap-2'>
                            {season.rewards.map((reward, index) => (
                              <Badge
                                key={index}
                                variant='outline'
                                className='text-xs border-purple-500/50 bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-300 font-medium px-3 py-1'
                              >
                                <Gift className='mr-1 h-3 w-3' />
                                {reward}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        <Button
                          className={`w-full h-12 font-bold text-white transition-all duration-300 text-sm shadow-lg ${
                            season.isActive
                              ? 'bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 hover:from-purple-500 hover:via-pink-500 hover:to-purple-500 hover:shadow-purple-500/25'
                              : 'bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-500 hover:to-slate-600'
                          }`}
                          disabled={!season.isActive}
                          onClick={e => {
                            e.stopPropagation();
                            router.push(`/seasons/${season.id}`);
                          }}
                        >
                          <Play className='mr-2 h-4 w-4' />
                          {season.isActive
                            ? t('seasons.actions.playSeason', 'seasons')
                            : t('seasons.actions.viewResults', 'seasons')}
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
