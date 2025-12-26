import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { Play, User, Crown, Music, Lock, Trophy } from 'lucide-react';
import { Music as MusicType } from '@/lib/types/collections';
import { useAccessControl } from '@/hooks/use-access-control';
import { AccessGate } from '@/components/premium/AccessGate';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { useIntl } from '@/providers/IntlProvider';
import Image from 'next/image';
import { DEBUG_MODE } from '@/constants/debug';

interface SongCardProps {
  song: MusicType;
  isLoggedIn: boolean;
  onClick: () => void;
  shouldReduceMotion: boolean;
  handleImageError: (songId: string) => void;
  imageErrors: Set<string>;
}

export function SongCard({
  song,
  isLoggedIn,
  onClick,
  shouldReduceMotion,
  handleImageError,
  imageErrors,
}: SongCardProps) {
  const { t } = useIntl();
  const { isPremium, isPremiumPlus } = useAccessControl();

  const canAccessSong = (): boolean => {
    if (!song.isPremium && !song.isExclusive) return true;

    if (song.accessLevel) {
      if (song.accessLevel === 'free') return true;
      if (song.accessLevel === 'premium' && (isPremium() || isPremiumPlus()))
        return true;
      if (song.accessLevel === 'premium_plus' && isPremiumPlus())
        return true;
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
  };

  const isPremiumSong = (): boolean => {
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

  const isExclusiveSong = (): boolean => {
    if (song.accessLevel === 'premium_plus') {
      return true;
    }

    if (song.premiumLevel === 'premium_plus') {
      return true;
    }

    return song.isExclusive || false;
  };

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty <= 1)
      return 'bg-emerald-500/30 text-emerald-200 border-emerald-400/50';
    if (difficulty <= 2) return 'bg-blue-500/30 text-blue-200 border-blue-400/50';
    if (difficulty <= 3)
      return 'bg-amber-500/30 text-amber-200 border-amber-400/50';
    if (difficulty <= 4) return 'bg-red-500/30 text-red-200 border-red-400/50';
    return 'bg-purple-500/30 text-purple-200 border-purple-400/50';
  };

  const getDifficultyText = (difficulty: number) => {
    if (difficulty <= 1) return t('difficulty.easy', 'songs.tabs.library');
    if (difficulty <= 2) return t('difficulty.normal', 'songs.tabs.library');
    if (difficulty <= 3) return t('difficulty.hard', 'songs.tabs.library');
    if (difficulty <= 4) return t('difficulty.expert', 'songs.tabs.library');
    return t('difficulty.master', 'songs.tabs.library');
  };

  const getPremiumBadge = () => {
    if (isExclusiveSong()) {
      return (
        <div className='absolute top-1 left-1 sm:top-2 sm:left-2'>
          <div className='bg-gradient-to-r from-purple-500/40 to-pink-500/40 backdrop-blur-sm border border-purple-400/60 rounded-full w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center shadow-lg'>
            <Crown className='w-3 h-3 sm:w-4 sm:h-4 text-purple-200' />
          </div>
        </div>
      );
    }

    if (isPremiumSong()) {
      return (
        <div className='absolute top-1 left-1 sm:top-2 sm:left-2'>
          <div className='bg-gradient-to-r from-yellow-500/40 to-orange-500/40 backdrop-blur-sm border border-yellow-400/60 rounded-full w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center shadow-lg'>
            <Music className='w-3 h-3 sm:w-4 sm:h-4 text-yellow-200' />
          </div>
        </div>
      );
    }

    return null;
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

  if (!canAccessSong()) {
    return (
      <AccessGate
        feature={
          isExclusiveSong()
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
                        song.songId || song._id?.toString() || ''
                      )
                    }
                  />
                )}
                <div className='absolute inset-0 rounded-full bg-black/60' />

                {getPremiumBadge()}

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
              <p className='text-xs text-slate-400 truncate'>
                {song.artist}
              </p>
            </div>
          </motion.div>
        }
      >
        <motion.div
          variants={hoverVariants}
          onClick={onClick}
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

              {getPremiumBadge()}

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
    );
  }

  return (
    <motion.div
      variants={hoverVariants}
      onClick={onClick}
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

          {getPremiumBadge()}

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
  );
}