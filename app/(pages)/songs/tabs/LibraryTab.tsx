'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Play,
  User,
  Search,
  Crown,
  Music,
  Filter,
  X,
  Trophy,
  Star,
  Target,
  Lock,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useMemo, useCallback } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Music as MusicType } from '@/lib/types/collections';
import { Skeleton } from '@/components/ui/skeleton';
import { DEBUG_MODE } from '@/constants/debug';
import { Label } from '@/components/ui/label';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { useAccessControl } from '@/hooks/use-access-control';
import { AccessGate } from '@/components/premium/AccessGate';
import Image from 'next/image';
import { useIntl } from '@/providers/IntlProvider';

interface LibraryTabProps {
  onStartPreloaded: (music: MusicType, difficulty: Difficulty) => void;
  isLoggedIn: boolean;
}

const getDifficultyColor = (difficulty: number) => {
  if (difficulty <= 1)
    return 'bg-emerald-500/30 text-emerald-200 border-emerald-400/50';
  if (difficulty <= 2) return 'bg-blue-500/30 text-blue-200 border-blue-400/50';
  if (difficulty <= 3)
    return 'bg-amber-500/30 text-amber-200 border-amber-400/50';
  if (difficulty <= 4) return 'bg-red-500/30 text-red-200 border-red-400/50';
  return 'bg-purple-500/30 text-purple-200 border-purple-400/50';
};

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

const backdropVariants = {
  hidden: {
    opacity: 0,
    scale: 1.05,
    filter: 'blur(10px)',
  },
  visible: {
    opacity: 1,
    scale: 1,
    filter: 'blur(20px)',
    transition: {
      duration: 0.6,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
  exit: {
    opacity: 0,
    scale: 1.05,
    filter: 'blur(10px)',
    transition: {
      duration: 0.4,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
};

const dialogVariants = {
  hidden: {
    opacity: 0,
    scale: 0.85,
    y: 30,
    filter: 'blur(2px)',
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
      mass: 0.8,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.9,
    y: 20,
    filter: 'blur(2px)',
    transition: {
      duration: 0.2,
      ease: 'easeInOut',
    },
  },
};

export default function LibraryTab({
  onStartPreloaded,
  isLoggedIn,
}: LibraryTabProps) {
  const { t } = useIntl();
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const { isPremium, isPremiumPlus } = useAccessControl();

  const getDifficultyText = (difficulty: number) => {
    if (difficulty <= 1) return t('difficulty.easy', 'songs.tabs.library');
    if (difficulty <= 2) return t('difficulty.normal', 'songs.tabs.library');
    if (difficulty <= 3) return t('difficulty.hard', 'songs.tabs.library');
    if (difficulty <= 4) return t('difficulty.expert', 'songs.tabs.library');
    return t('difficulty.master', 'songs.tabs.library');
  };

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [selectedSeason, setSelectedSeason] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedGameDifficulty, setSelectedGameDifficulty] =
    useState<Difficulty>('medium');
  const [detailedSong, setDetailedSong] = useState<MusicType | null>(null);
  const [musics, setMusics] = useState<MusicType[]>([]);
  const [loading, setLoading] = useState(true);
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchMusic = async () => {
      setLoading(true);
      try {
        let res;
        if (isLoggedIn) {
          res = await fetch(
            '/api/musics?includeUserStats=true&includeSeasons=true'
          );
        } else {
          res = await fetch('/api/musics?includeSeasons=true');
        }
        const data = await res.json();
        // Ensure data is always an array
        setMusics(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Failed to fetch music:', error);
        // Set to empty array if there's an error
        setMusics([]);
      } finally {
        setLoading(false);
      }
    };
    fetchMusic();
  }, [isLoggedIn]);

  const handleImageError = (songId: string) => {
    setImageErrors(prev => new Set(prev).add(songId));
  };

  const canAccessSong = useCallback(
    (song: MusicType): boolean => {
      if (!song.isPremium && !song.isExclusive) return true;

      if (song.accessLevel) {
        if (song.accessLevel === 'free') return true;
        if (song.accessLevel === 'premium' && (isPremium() || isPremiumPlus()))
          return true;
        if (song.accessLevel === 'premium_plus' && isPremiumPlus()) return true;
        return false;
      }

      if (song.premiumLevel) {
        if (song.premiumLevel === 'basic') return true;
        if (song.premiumLevel === 'premium' && (isPremium() || isPremiumPlus()))
          return true;
        if (song.premiumLevel === 'premium_plus' && isPremiumPlus())
          return true;
        return false;
      }

      if (song.isExclusive) {
        return isPremium() || isPremiumPlus();
      }

      if (song.isPremium) {
        return isPremium() || isPremiumPlus();
      }

      return true;
    },
    [isPremium, isPremiumPlus]
  );

  const isPremiumSong = (song: MusicType): boolean => {
    if (song.accessLevel === 'premium' || song.accessLevel === 'premium_plus') {
      return true;
    }

    if (
      song.premiumLevel === 'premium' ||
      song.premiumLevel === 'premium_plus'
    ) {
      return true;
    }

    return song.isPremium || false;
  };

  const isExclusiveSong = (song: MusicType): boolean => {
    if (song.accessLevel === 'premium_plus') {
      return true;
    }

    if (song.premiumLevel === 'premium_plus') {
      return true;
    }

    return song.isExclusive || false;
  };

  const getPremiumBadge = (song: MusicType) => {
    if (isExclusiveSong(song)) {
      return (
        <div className='absolute top-1 left-1 sm:top-2 sm:left-2'>
          <div className='bg-gradient-to-r from-purple-500/40 to-pink-500/40 backdrop-blur-sm border border-purple-400/60 rounded-full w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center shadow-lg'>
            <Crown className='w-3 h-3 sm:w-4 sm:h-4 text-purple-200' />
          </div>
        </div>
      );
    }

    if (isPremiumSong(song)) {
      return (
        <div className='absolute top-1 left-1 sm:top-2 sm:left-2'>
          <div className='bg-gradient-to-r from-yellow-500/40 to-orange-500/40 backdrop-blur-sm border border-yellow-400/60 rounded-full w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center shadow-lg'>
            <Star className='w-3 h-3 sm:w-4 sm:h-4 text-yellow-200' />
          </div>
        </div>
      );
    }

    return null;
  };

  const genres = useMemo(() => {
    if (!Array.isArray(musics) || musics.length === 0) return [];
    const allGenres = [...new Set(musics.map(song => song.genre))];
    return ['all', ...allGenres];
  }, [musics]);

  const seasons = useMemo(() => {
    if (!Array.isArray(musics) || musics.length === 0) return [];
    const allSeasons = [
      ...new Set(musics.map(song => song.season?.name).filter(Boolean)),
    ];
    return ['all', ...allSeasons];
  }, [musics]);

  const filteredSongs = useMemo(() => {
    if (!Array.isArray(musics)) return [];
    const filtered = musics.filter(song => {
      const matchesSearch =
        song.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        song.artist.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesGenre =
        selectedGenre === 'all' || song.genre === selectedGenre;
      const hasAccess = canAccessSong(song);

      return matchesSearch && matchesGenre && hasAccess;
    });

    return filtered;
  }, [musics, searchTerm, selectedGenre, canAccessSong]);

  const clearFilters = useCallback(() => {
    setSearchTerm('');
    setSelectedGenre('all');
    setSelectedDifficulty('all');
    setSelectedSeason('all');
  }, []);

  const handleSongClick = useCallback((song: MusicType) => {
    setDetailedSong(song);
  }, []);

  const hasActiveFilters =
    searchTerm ||
    selectedGenre !== 'all' ||
    selectedDifficulty !== 'all' ||
    selectedSeason !== 'all';

  return (
    <div className='relative h-full flex flex-col'>
      <AnimatePresence mode='wait'>
        {detailedSong && (
          <motion.div
            key='backdrop'
            variants={backdropVariants}
            initial='hidden'
            animate='visible'
            exit='exit'
            className='absolute inset-0 w-full h-full -z-10 will-change-transform'
          >
            {detailedSong.imageUrl && (
              <Image
                src={detailedSong.imageUrl}
                alt='Song artwork background'
                fill
                className='object-cover scale-110'
                loading='lazy'
                onError={() =>
                  handleImageError(
                    detailedSong.songId || detailedSong._id?.toString() || ''
                  )
                }
              />
            )}
            <div className='absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/90 to-slate-900/60' />
          </motion.div>
        )}
      </AnimatePresence>
      <div className='absolute inset-0 bg-slate-900/85 -z-20' />

      <div className='relative z-10 flex flex-col h-full mt-4 sm:mt-6 mb-4 sm:mb-6'>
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
                placeholder={t('search', 'songs.tabs.library')}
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
                        value={selectedGenre}
                        onChange={e => setSelectedGenre(e.target.value)}
                        className='w-full px-2.5 sm:px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:border-indigo-400/60 transition-all duration-200 text-sm'
                      >
                        {genres.map(genre => (
                          <option
                            key={genre}
                            value={genre}
                            className='bg-slate-800'
                          >
                            {genre === 'all'
                              ? t('filters.allGenres', 'songs.tabs.library')
                              : genre}
                          </option>
                        ))}
                      </select>
                      <select
                        value={selectedSeason}
                        onChange={e => setSelectedSeason(e.target.value)}
                        className='w-full px-2.5 sm:px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:border-indigo-400/60 transition-all duration-200 text-sm'
                      >
                        {seasons.map(season => (
                          <option
                            key={season}
                            value={season}
                            className='bg-slate-800'
                          >
                            {season === 'all'
                              ? t('filters.allSeasons', 'songs.tabs.library')
                              : season}
                          </option>
                        ))}
                      </select>
                      <select
                        value={selectedDifficulty}
                        onChange={e => setSelectedDifficulty(e.target.value)}
                        className='w-full px-2.5 sm:px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:border-indigo-400/60 transition-all duration-200 text-sm'
                      >
                        <option value='all' className='bg-slate-800'>
                          {t('filters.allDifficulties', 'songs.tabs.library')}
                        </option>
                        <option value='easy' className='bg-slate-800'>
                          {t('difficulty.easy', 'songs.tabs.library')}
                        </option>
                        <option value='normal' className='bg-slate-800'>
                          {t('difficulty.normal', 'songs.tabs.library')}
                        </option>
                        <option value='hard' className='bg-slate-800'>
                          {t('difficulty.hard', 'songs.tabs.library')}
                        </option>
                        <option value='expert' className='bg-slate-800'>
                          {t('difficulty.expert', 'songs.tabs.library')}
                        </option>
                        <option value='master' className='bg-slate-800'>
                          {t('difficulty.master', 'songs.tabs.library')}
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
                          {t('filters.clear', 'songs.tabs.library')}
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
                  {filteredSongs.length}
                </span>{' '}
                {filteredSongs.length === 1
                  ? t('stats.music', 'songs.tabs.library')
                  : t('stats.musicPlural', 'songs.tabs.library')}{' '}
                {filteredSongs.length === 1
                  ? t('stats.found', 'songs.tabs.library')
                  : t('stats.foundPlural', 'songs.tabs.library')}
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
                    {t('filters.activeFilters', 'songs.tabs.library')}
                  </span>
                </div>
              )}
            </motion.div>
          </div>
        </motion.div>

        <div className='flex-1 overflow-y-auto min-h-0 px-3 sm:px-6 mb-4 sm:mb-6'>
          <motion.div
            variants={containerVariants}
            initial='hidden'
            animate='show'
            className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 pb-10 pt-10'
          >
            {loading
              ? [...Array(12)].map((_, i) => (
                  <motion.div
                    key={i}
                    variants={itemVariants}
                    className='space-y-2'
                  >
                    <Skeleton className='w-full aspect-square rounded-full' />
                    <Skeleton className='h-3 sm:h-4 w-3/4 mx-auto' />
                    <Skeleton className='h-3 sm:h-4 w-1/2 mx-auto' />
                  </motion.div>
                ))
              : Array.isArray(filteredSongs) ? filteredSongs.map(song => (
                  <motion.div
                    key={
                      song._id?.toString() ||
                      song.songId ||
                      `song-${Math.random()}`
                    }
                    variants={itemVariants}
                    whileHover={shouldReduceMotion ? {} : 'hover'}
                    whileTap={shouldReduceMotion ? {} : 'tap'}
                    className='will-change-transform'
                  >
                    {isPremiumSong(song) || isExclusiveSong(song) ? (
                      <AccessGate
                        feature={
                          isExclusiveSong(song)
                            ? 'MUSIC_EXCLUSIVE_SONGS'
                            : 'MUSIC_PREMIUM_SONGS'
                        }
                        fallback={
                          <motion.div
                            variants={hoverVariants}
                            className='cursor-pointer group relative'
                          >
                            <div className='relative w-full aspect-square max-w-[220px] mx-auto'>
                              <div className='absolute inset-0 bg-gradient-to-br from-slate-300 to-slate-500 rounded-full shadow-2xl opacity-50'>
                                {imageErrors.has(
                                  song.songId || song._id?.toString() || ''
                                ) || !song.imageUrl ? (
                                  <div className='w-full h-full rounded-full border-2 sm:border-4 border-slate-600/50 bg-slate-700 flex items-center justify-center'>
                                    <Music className='w-8 h-8 sm:w-12 sm:h-12 text-slate-400' />
                                  </div>
                                ) : (
                                  <Image
                                    src={song.imageUrl}
                                    alt={song.title}
                                    fill
                                    className='object-cover rounded-full border-2 sm:border-4 border-slate-600/50 opacity-50'
                                    onError={() =>
                                      handleImageError(
                                        song.songId ||
                                          song._id?.toString() ||
                                          ''
                                      )
                                    }
                                  />
                                )}
                                <div className='absolute inset-0 rounded-full bg-black/60' />

                                {getPremiumBadge(song)}

                                <div className='absolute inset-0 flex items-center justify-center'>
                                  <div className='text-center'>
                                    <Lock className='w-8 h-8 text-white mx-auto mb-2' />
                                    <p className='text-xs text-white font-medium'>
                                      {t(
                                        'premium.locked',
                                        'songs.tabs.library'
                                      )}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className='mt-1.5 sm:mt-2 text-center space-y-0.5 sm:space-y-1'>
                              <h4 className='font-semibold text-slate-400 text-xs sm:text-sm truncate'>
                                {song.title}
                              </h4>
                              <p className='text-xs text-slate-500 truncate'>
                                {song.artist}
                              </p>
                            </div>
                          </motion.div>
                        }
                      >
                        <motion.div
                          variants={hoverVariants}
                          onClick={() => handleSongClick(song)}
                          className='cursor-pointer group relative'
                        >
                          <div className='relative w-full aspect-square max-w-[220px] mx-auto'>
                            <div className='absolute inset-0 bg-gradient-to-br from-slate-300 to-slate-500 rounded-full shadow-2xl group-hover:shadow-indigo-500/30 transition-shadow duration-300'>
                              {imageErrors.has(
                                song.songId || song._id?.toString() || ''
                              ) || !song.imageUrl ? (
                                <div className='w-full h-full rounded-full border-2 sm:border-4 border-slate-600/50 bg-slate-700 flex items-center justify-center'>
                                  <Music className='w-8 h-8 sm:w-12 sm:h-12 text-slate-400' />
                                </div>
                              ) : (
                                <Image
                                  src={song.imageUrl}
                                  alt={song.title}
                                  fill
                                  className='object-cover rounded-full border-2 sm:border-4 border-slate-600/50 group-hover:border-indigo-400/60 transition-all duration-300 group-hover:scale-105'
                                  onError={() =>
                                    handleImageError(
                                      song.songId || song._id?.toString() || ''
                                    )
                                  }
                                />
                              )}
                              <div className='absolute inset-0 rounded-full bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300' />

                              {isLoggedIn && song.userStats?.hasPlayed && (
                                <div className='absolute top-1 left-1 sm:top-2 sm:left-2'>
                                  <div className='bg-gradient-to-r from-yellow-500/40 to-orange-500/40 backdrop-blur-sm border border-yellow-400/60 rounded-full w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center shadow-lg'>
                                    <span className='text-xs font-bold text-yellow-200'>
                                      {song.userStats.bestRank}
                                    </span>
                                  </div>
                                </div>
                              )}

                              {getPremiumBadge(song)}

                              <div className='absolute top-1 right-1 sm:top-2 sm:right-2'>
                                <div
                                  className={`text-xs px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full font-bold border backdrop-blur-sm ${getDifficultyColor(
                                    song.difficulty
                                  )}`}
                                >
                                  {getDifficultyText(song.difficulty)}
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className='mt-1.5 sm:mt-2 text-center space-y-0.5 sm:space-y-1'>
                            <h4 className='font-semibold text-white text-xs sm:text-sm truncate group-hover:text-indigo-300 transition-colors duration-200'>
                              {song.title}
                            </h4>
                            <p className='text-xs text-slate-400 truncate'>
                              {song.artist}
                            </p>
                            {song.season && (
                              <div className='text-xs text-purple-300 font-medium'>
                                {song.season.name}
                              </div>
                            )}
                            {isLoggedIn && song.userStats?.hasPlayed && (
                              <div className='text-xs text-indigo-300 font-medium'>
                                {t('stats.best', 'songs.tabs.library')}:{' '}
                                {song.userStats.bestScore.toLocaleString()}{' '}
                                {t('stats.points', 'songs.tabs.library')}
                              </div>
                            )}
                            {isLoggedIn && !song.userStats?.hasPlayed && (
                              <div className='text-xs text-slate-400 font-medium'>
                                {t('stats.playToSee', 'songs.tabs.library')}
                              </div>
                            )}
                          </div>
                        </motion.div>
                      </AccessGate>
                    ) : (
                      <motion.div
                        variants={hoverVariants}
                        onClick={() => handleSongClick(song)}
                        className='cursor-pointer group relative'
                      >
                        <div className='relative w-full aspect-square max-w-[220px] mx-auto'>
                          <div className='absolute inset-0 bg-gradient-to-br from-slate-300 to-slate-500 rounded-full shadow-2xl group-hover:shadow-indigo-500/30 transition-shadow duration-300'>
                            {imageErrors.has(
                              song.songId || song._id?.toString() || ''
                            ) || !song.imageUrl ? (
                              <div className='w-full h-full rounded-full border-2 sm:border-4 border-slate-600/50 bg-slate-700 flex items-center justify-center'>
                                <Music className='w-8 h-8 sm:w-12 sm:h-12 text-slate-400' />
                              </div>
                            ) : (
                              <Image
                                src={song.imageUrl}
                                alt={song.title}
                                fill
                                className='object-cover rounded-full border-2 sm:border-4 border-slate-600/50 group-hover:border-indigo-400/60 transition-all duration-300 group-hover:scale-105'
                                onError={() =>
                                  handleImageError(
                                    song.songId || song._id?.toString() || ''
                                  )
                                }
                              />
                            )}
                            <div className='absolute inset-0 rounded-full bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300' />

                            {isLoggedIn && song.userStats?.hasPlayed && (
                              <div className='absolute top-1 left-1 sm:top-2 sm:left-2'>
                                <div className='bg-gradient-to-r from-yellow-500/40 to-orange-500/40 backdrop-blur-sm border border-yellow-400/60 rounded-full w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center shadow-lg'>
                                  <span className='text-xs font-bold text-yellow-200'>
                                    {song.userStats.bestRank}
                                  </span>
                                </div>
                              </div>
                            )}

                            {getPremiumBadge(song)}

                            <div className='absolute top-1 right-1 sm:top-2 sm:right-2'>
                              <div
                                className={`text-xs px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full font-bold border backdrop-blur-sm ${getDifficultyColor(
                                  song.difficulty
                                )}`}
                              >
                                {getDifficultyText(song.difficulty)}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className='mt-1.5 sm:mt-2 text-center space-y-0.5 sm:space-y-1'>
                          <h4 className='font-semibold text-white text-xs sm:text-sm truncate group-hover:text-indigo-300 transition-colors duration-200'>
                            {song.title}
                          </h4>
                          <p className='text-xs text-slate-400 truncate'>
                            {song.artist}
                          </p>
                          {song.season && (
                            <div className='text-xs text-purple-300 font-medium'>
                              {song.season.name}
                            </div>
                          )}
                          {isLoggedIn && song.userStats?.hasPlayed && (
                            <div className='text-xs text-indigo-300 font-medium'>
                              {t('stats.best', 'songs.tabs.library')}:{' '}
                              {song.userStats.bestScore.toLocaleString()}{' '}
                              {t('stats.points', 'songs.tabs.library')}
                            </div>
                          )}
                          {isLoggedIn && !song.userStats?.hasPlayed && (
                            <div className='text-xs text-slate-400 font-medium'>
                              {t('stats.playToSee', 'songs.tabs.library')}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                )) : null}
          </motion.div>
        </div>

        {!isLoggedIn && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: shouldReduceMotion ? 0 : 0.3,
              duration: shouldReduceMotion ? 0.1 : 0.4,
            }}
            className='flex-shrink-0 p-3 sm:p-4 mt-3 sm:mt-4'
          >
            <Card className='bg-gradient-to-r from-indigo-900/60 via-purple-900/60 to-pink-900/60 backdrop-blur-xl border-indigo-400/30 p-3 sm:p-4 text-center'>
              <motion.div
                animate={shouldReduceMotion ? {} : { rotate: [0, 8, -8, 0] }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  repeatDelay: 4,
                  ease: 'easeInOut',
                }}
                className='flex items-center justify-center mb-2 sm:mb-3'
              >
                <Crown className='h-5 w-5 sm:h-6 sm:w-6 text-indigo-300' />
              </motion.div>
              <h4 className='text-sm sm:text-base font-bold text-indigo-200 mb-1.5 sm:mb-2'>
                {t('premium.title', 'songs.tabs.library')}
              </h4>
              <p className='text-xs sm:text-sm text-slate-300 mb-3 sm:mb-4'>
                {t('premium.description', 'songs.tabs.library')}
              </p>
              <Button
                onClick={() => router.push('/auth/signin')}
                size='sm'
                className='w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-400 hover:via-purple-400 hover:to-pink-400 text-white font-bold py-2 text-xs sm:text-sm transition-all duration-300'
              >
                {t('premium.loginButton', 'songs.tabs.library')}
              </Button>
            </Card>
          </motion.div>
        )}
      </div>

      <AnimatePresence mode='wait'>
        {detailedSong && (
          <Dialog
            open={!!detailedSong}
            onOpenChange={isOpen => {
              if (!isOpen) setDetailedSong(null);
            }}
          >
            <DialogContent className='bg-transparent border-0 p-0 text-white max-w-[95vw] sm:max-w-sm md:max-w-md max-h-[85vh] mx-auto'>
              <motion.div
                key='dialog-content'
                variants={dialogVariants}
                initial='hidden'
                animate='visible'
                exit='exit'
                className='bg-slate-900/90 backdrop-blur-md border border-indigo-400/30 rounded-xl shadow-2xl will-change-transform max-h-full flex flex-col'
              >
                <div className='relative flex-shrink-0'>
                  <div className='relative w-full aspect-[4/3]'>
                    {imageErrors.has(detailedSong.songId) ||
                    !detailedSong.imageUrl ? (
                      <div className='w-full h-full bg-slate-700 flex items-center justify-center'>
                        <Music className='w-12 h-12 text-slate-400' />
                      </div>
                    ) : (
                      <Image
                        src={detailedSong.imageUrl}
                        alt={detailedSong.title}
                        fill
                        className='object-cover'
                        onError={() =>
                          handleImageError(
                            detailedSong.songId ||
                              detailedSong._id?.toString() ||
                              ''
                          )
                        }
                      />
                    )}
                    <div className='absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent' />
                  </div>

                  {isLoggedIn && detailedSong.userStats?.hasPlayed && (
                    <div className='absolute top-2 left-2'>
                      <div className='bg-gradient-to-r from-yellow-500/40 to-orange-500/40 backdrop-blur-sm border border-yellow-400/60 rounded-lg px-2 py-1'>
                        <div className='flex items-center gap-1 text-yellow-200'>
                          <Trophy className='w-3 h-3' />
                          <span className='text-xs font-bold'>
                            {detailedSong.userStats.bestRank}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className='absolute top-2 right-2'>
                    <div
                      className={`px-2 py-1 rounded-lg text-xs font-bold border backdrop-blur-sm ${getDifficultyColor(
                        detailedSong.difficulty
                      )}`}
                    >
                      {getDifficultyText(detailedSong.difficulty)}
                    </div>
                  </div>
                </div>

                <div className='flex-1 min-h-0 overflow-y-auto'>
                  <div className='p-2 sm:p-3 space-y-2 sm:space-y-3'>
                    <DialogHeader className='text-left space-y-0.5'>
                      <DialogTitle className='text-sm font-bold bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300 bg-clip-text text-transparent line-clamp-2'>
                        {detailedSong.title}
                      </DialogTitle>
                      <DialogDescription className='text-slate-300 text-xs flex items-center gap-1 line-clamp-1'>
                        <User className='w-3 h-3 flex-shrink-0' />{' '}
                        {detailedSong.artist}
                      </DialogDescription>
                    </DialogHeader>

                    <div className='px-1.5 py-0.5 bg-indigo-500/20 text-indigo-300 rounded text-xs border border-indigo-400/30 inline-flex items-center gap-1'>
                      <Music className='w-3 h-3' />
                      {detailedSong.genre}
                    </div>

                    <div className='space-y-1.5'>
                      <Label className='text-xs font-bold text-white flex items-center gap-1'>
                        <Target className='w-3 h-3 text-indigo-400' />
                        {t('play.difficulty', 'songs.tabs.library')}
                      </Label>
                      <div className='grid grid-cols-3 gap-1'>
                        <Button
                          variant={
                            selectedGameDifficulty === 'easy'
                              ? 'default'
                              : 'outline'
                          }
                          size='sm'
                          onClick={() => setSelectedGameDifficulty('easy')}
                          className={`h-7 sm:h-8 text-xs font-medium transition-all duration-200 ${
                            selectedGameDifficulty === 'easy'
                              ? 'bg-gradient-to-br from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white border-0'
                              : 'bg-slate-800/50 border-slate-600/50 text-emerald-300 hover:bg-emerald-600/20'
                          }`}
                        >
                          {t('difficulty.easy', 'songs.tabs.library')}
                        </Button>
                        <Button
                          variant={
                            selectedGameDifficulty === 'medium'
                              ? 'default'
                              : 'outline'
                          }
                          size='sm'
                          onClick={() => setSelectedGameDifficulty('medium')}
                          className={`h-7 sm:h-8 text-xs font-medium transition-all duration-200 ${
                            selectedGameDifficulty === 'medium'
                              ? 'bg-gradient-to-br from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white border-0'
                              : 'bg-slate-800/50 border-slate-600/50 text-blue-300 hover:bg-blue-600/20'
                          }`}
                        >
                          {t('difficulty.medium', 'songs.tabs.library')}
                        </Button>
                        <Button
                          variant={
                            selectedGameDifficulty === 'hard'
                              ? 'default'
                              : 'outline'
                          }
                          size='sm'
                          onClick={() => setSelectedGameDifficulty('hard')}
                          className={`h-7 sm:h-8 text-xs font-medium transition-all duration-200 ${
                            selectedGameDifficulty === 'hard'
                              ? 'bg-gradient-to-br from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white border-0'
                              : 'bg-slate-800/50 border-slate-600/50 text-red-300 hover:bg-red-600/20'
                          }`}
                        >
                          {t('difficulty.hard', 'songs.tabs.library')}
                        </Button>
                      </div>
                    </div>

                    {isLoggedIn && (
                      <div className='bg-slate-800/50 rounded-lg p-2 space-y-2'>
                        <h3 className='text-xs font-bold text-white flex items-center gap-1'>
                          <Trophy className='w-3 h-3 text-yellow-400' />
                          {detailedSong.userStats?.hasPlayed
                            ? t('stats.yourResults', 'songs.tabs.library')
                            : t('play.loginRequired', 'songs.tabs.library')}
                        </h3>
                        <div className='space-y-2'>
                          <div className='text-center p-2 bg-slate-700/40 rounded'>
                            <div className='text-sm font-bold text-indigo-300'>
                              {(() => {
                                const stats =
                                  detailedSong.userStats?.difficultyStats?.[
                                    selectedGameDifficulty
                                  ];
                                if (stats?.hasPlayed) {
                                  return `${stats.bestScore.toLocaleString()} ${t('stats.points', 'songs.tabs.library')}`;
                                }
                                return t(
                                  'stats.neverPlayed',
                                  'songs.tabs.library'
                                );
                              })()}
                            </div>
                            <div className='text-xs text-slate-400'>
                              {selectedGameDifficulty === 'easy'
                                ? t('difficulty.easy', 'songs.tabs.library')
                                : selectedGameDifficulty === 'medium'
                                  ? t('difficulty.medium', 'songs.tabs.library')
                                  : t('difficulty.hard', 'songs.tabs.library')}
                            </div>
                          </div>

                          {(() => {
                            const stats =
                              detailedSong.userStats?.difficultyStats?.[
                                selectedGameDifficulty
                              ];
                            if (stats?.hasPlayed) {
                              return (
                                <div className='grid grid-cols-2 gap-1'>
                                  <div className='text-center p-1 bg-slate-700/30 rounded'>
                                    <div className='text-xs font-bold text-green-300'>
                                      {stats.bestAccuracy.toFixed(1)}%
                                    </div>
                                    <div className='text-xs text-slate-400'>
                                      {t(
                                        'stats.accuracy',
                                        'songs.tabs.library'
                                      )}
                                    </div>
                                  </div>
                                  <div className='text-center p-1 bg-slate-700/30 rounded'>
                                    <div className='text-xs font-bold text-yellow-300'>
                                      {stats.bestRank}
                                    </div>
                                    <div className='text-xs text-slate-400'>
                                      {t('stats.rank', 'songs.tabs.library')}
                                    </div>
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          })()}
                        </div>

                        {detailedSong.userStats?.hasPlayed && (
                          <div className='mt-2 pt-2 border-t border-slate-600/30'>
                            <div className='text-xs text-slate-400 mb-1'>
                              {t('stats.allDifficulties', 'songs.tabs.library')}
                              :
                            </div>
                            <div className='flex gap-1'>
                              {Object.entries(
                                detailedSong.userStats.difficultyStats
                              ).map(([difficulty, stats]) => (
                                <div
                                  key={difficulty}
                                  className={`text-xs px-1.5 py-0.5 rounded ${
                                    stats.hasPlayed
                                      ? 'bg-slate-700/50 text-slate-200'
                                      : 'bg-slate-800/30 text-slate-500'
                                  }`}
                                >
                                  {difficulty === 'easy'
                                    ? t('difficulty.easy', 'songs.tabs.library')
                                    : difficulty === 'medium'
                                      ? t(
                                          'difficulty.medium',
                                          'songs.tabs.library'
                                        )
                                      : t(
                                          'difficulty.hard',
                                          'songs.tabs.library'
                                        )}
                                  :{' '}
                                  {stats.hasPlayed
                                    ? stats.bestScore.toLocaleString()
                                    : '0'}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {isLoggedIn && detailedSong.userStats?.hasPlayed && (
                      <div className='text-xs text-slate-400 mt-2'>
                        {t('stats.totalPlays', 'songs.tabs.library')}:{' '}
                        {detailedSong.userStats.totalPlays}
                      </div>
                    )}

                    <Button
                      onClick={() => {
                        if (detailedSong) {
                          onStartPreloaded(
                            detailedSong,
                            selectedGameDifficulty
                          );
                          setDetailedSong(null);
                        }
                      }}
                      disabled={!isLoggedIn && !DEBUG_MODE}
                      size='lg'
                      className='w-full h-8 sm:h-9 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-400 hover:via-purple-400 hover:to-pink-400 transition-all duration-300 text-sm font-bold rounded-lg'
                    >
                      <Play className='mr-2 h-4 w-4 fill-white' />
                      {t('play.button', 'songs.tabs.library')}
                    </Button>

                    {!isLoggedIn && DEBUG_MODE && (
                      <p className='text-center text-red-300 text-xs bg-red-500/10 border border-red-500/20 rounded-lg p-2'>
                        {t('play.loginRequired', 'songs.tabs.library')}
                      </p>
                    )}

                    <div className='h-2'></div>
                  </div>
                </div>
              </motion.div>
            </DialogContent>
          </Dialog>
        )}
      </AnimatePresence>
    </div>
  );
}
