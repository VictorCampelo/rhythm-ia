import { AccessGate } from '@/components/premium/AccessGate';
import { useAccessControl } from '@/hooks/use-access-control';
import { Music as MusicType } from '@/lib/types/collections';
import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import { Crown, Lock, Music } from 'lucide-react';
import Image from 'next/image';
import { memo } from 'react';
import { MusicCard } from '../shared/MusicCard';

interface MusicWithUserStats extends MusicType {
  userStats?: {
    hasPlayed: boolean;
    bestScore: number;
    bestRank: string;
  };
}

interface SongCardProps {
  song: MusicWithUserStats;
  isLoggedIn: boolean;
  onClick: () => void;
  shouldReduceMotion: boolean;
  handleImageError: (songId: string) => void;
  imageErrors: Set<string>;
  onHover?: (song: MusicWithUserStats | null) => void;
}

export const SongCard = memo(function SongCard({
  song,
  isLoggedIn,
  onClick,
  shouldReduceMotion,
  handleImageError,
  imageErrors,
  onHover,
}: SongCardProps) {
  const { t } = useIntl();
  const { isPremium, isPremiumPlus } = useAccessControl();
  const songId = song.songId || song._id?.toString() || '';

  const canAccessSong = (): boolean => {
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
      if (song.premiumLevel === 'premium_plus' && isPremiumPlus()) return true;
      return false;
    }
    if (song.isExclusive) return isPremium() || isPremiumPlus();
    if (song.isPremium) return isPremium() || isPremiumPlus();
    return true;
  };

  const isPremiumSong = (): boolean => {
    return (
      song.accessLevel === 'premium' ||
      song.accessLevel === 'premium_plus' ||
      song.premiumLevel === 'premium' ||
      song.premiumLevel === 'premium_plus' ||
      song.isPremium ||
      false
    );
  };

  const isExclusiveSong = (): boolean => {
    return (
      song.accessLevel === 'premium_plus' ||
      song.premiumLevel === 'premium_plus' ||
      song.isExclusive ||
      false
    );
  };

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty <= 1)
      return 'bg-emerald-500/30 text-emerald-200 border-emerald-400/50';
    if (difficulty <= 2)
      return 'bg-blue-500/30 text-blue-200 border-blue-400/50';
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

  const difficultyValue = Number(song.difficulty);

  const getPremiumBadge = () => {
    if (isExclusiveSong()) {
      return (
        <motion.div
          whileHover={{ scale: 1.15, rotate: 10 }}
          className='bg-gradient-to-r from-purple-500/50 to-pink-500/50 backdrop-blur-md border border-purple-400/70 rounded-full w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center shadow-lg shadow-purple-500/30'
        >
          <Crown className='w-3 h-3 sm:w-4 sm:h-4 text-purple-100' />
        </motion.div>
      );
    }
    if (isPremiumSong()) {
      return (
        <motion.div
          whileHover={{ scale: 1.15 }}
          className='bg-gradient-to-r from-yellow-500/50 to-orange-500/50 backdrop-blur-md border border-yellow-400/70 rounded-full w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center shadow-lg shadow-yellow-500/30'
        >
          <Music className='w-3 h-3 sm:w-4 sm:h-4 text-yellow-100' />
        </motion.div>
      );
    }
    return null;
  };

  const rankBadge =
    isLoggedIn && song.userStats?.hasPlayed ? (
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className='bg-gradient-to-r from-yellow-500/50 to-orange-500/50 backdrop-blur-md border border-yellow-400/70 rounded-full w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center shadow-lg shadow-yellow-500/30'
      >
        <span className='text-xs font-bold text-yellow-100'>
          {song.userStats.bestRank}
        </span>
      </motion.div>
    ) : null;

  const difficultyBadge = (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className={`text-xs px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full font-bold border backdrop-blur-md ${getDifficultyColor(difficultyValue)}`}
    >
      {getDifficultyText(difficultyValue)}
    </motion.div>
  );

  const subtitle =
    isLoggedIn && song.userStats?.hasPlayed ? (
      <motion.div
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        className='text-xs text-indigo-300 font-medium'
      >
        {t('stats.best', 'songs.tabs.library')}:{' '}
        {song.userStats.bestScore.toLocaleString()}{' '}
        {t('stats.points', 'songs.tabs.library')}
      </motion.div>
    ) : null;

  const fullCard = (
    <MusicCard
      imageUrl={song.imageUrl}
      title={song.title}
      artist={song.artist}
      onClick={onClick}
      onHoverStart={() => onHover?.(song)}
      onHoverEnd={() => onHover?.(null)}
      badgesLeft={
        <>
          {rankBadge}
          {getPremiumBadge()}
        </>
      }
      badgesRight={difficultyBadge}
      subtitle={subtitle}
      shouldReduceMotion={shouldReduceMotion}
      imageError={imageErrors.has(songId)}
      onImageError={() => handleImageError(songId)}
    />
  );
  if (!canAccessSong()) {
    return (
      <AccessGate
        feature={
          isExclusiveSong() ? 'MUSIC_EXCLUSIVE_SONGS' : 'MUSIC_PREMIUM_SONGS'
        }
        fallback={
          <motion.div
            whileHover={{ scale: shouldReduceMotion ? 1 : 1.08 }}
            whileTap={{ scale: 0.95 }}
            className='cursor-pointer group relative'
            onHoverStart={() => onHover?.(song)}
            onHoverEnd={() => onHover?.(null)}
          >
            <div className='relative w-full aspect-square max-w-[220px] mx-auto overflow-hidden'>
              <motion.div
                className='absolute inset-0 bg-gradient-to-br from-slate-400/20 to-slate-600/20 rounded-full shadow-2xl'
                whileHover={{ boxShadow: '0 0 30px rgba(100, 100, 150, 0.3)' }}
              >
                {imageErrors.has(songId) || !song.imageUrl ? (
                  <motion.div
                    className='w-full h-full rounded-full border-2 sm:border-4 border-slate-600/50 bg-slate-800/80 flex items-center justify-center'
                    whileHover={{ borderColor: 'rgba(148, 163, 184, 0.6)' }}
                  >
                    <Music className='w-8 h-8 sm:w-12 sm:h-12 text-slate-500' />
                  </motion.div>
                ) : (
                  <motion.div
                    className='relative w-full h-full'
                    whileHover={{ scale: 1.15 }}
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                  >
                    <Image
                      src={song.imageUrl}
                      alt={song.title}
                      fill
                      className='object-cover rounded-full border-2 sm:border-4 border-slate-600/50 opacity-40 grayscale transition-all duration-300 group-hover:opacity-50 group-hover:grayscale-[70%]'
                      onError={() => handleImageError(songId)}
                    />
                  </motion.div>
                )}
                <motion.div
                  className='absolute inset-0 rounded-full bg-gradient-to-t from-black/80 via-black/50 to-transparent'
                  whileHover={{
                    background:
                      'linear-gradient(to top, rgba(0,0,0,0.9), rgba(0,0,0,0.4), transparent)',
                  }}
                  transition={{ duration: 0.3 }}
                />
                {getPremiumBadge() && (
                  <motion.div
                    className='absolute top-1 left-1 sm:top-2 sm:left-2 z-10'
                    whileHover={{ scale: 1.2, rotate: 5 }}
                  >
                    {getPremiumBadge()}
                  </motion.div>
                )}
                <motion.div
                  initial={{ opacity: 0.8 }}
                  whileHover={{ opacity: 1, scale: 1.1 }}
                  transition={{ duration: 0.3 }}
                  className='absolute inset-0 flex items-center justify-center z-20'
                >
                  <motion.div
                    animate={shouldReduceMotion ? {} : { y: [0, -5, 0] }}
                    transition={{
                      repeat: Infinity,
                      duration: 1.8,
                      ease: 'easeInOut',
                    }}
                    className='text-center'
                  >
                    <motion.div
                      whileHover={{ scale: 1.2, rotate: [0, -10, 10, 0] }}
                      transition={{ duration: 0.5 }}
                    >
                      <Lock className='w-10 h-10 sm:w-12 sm:h-12 text-white/95 mx-auto mb-2 drop-shadow-xl' />
                    </motion.div>
                    <motion.p
                      className='text-xs sm:text-sm text-white/95 font-bold drop-shadow-lg tracking-wide'
                      whileHover={{ scale: 1.05 }}
                    >
                      {t('premium.locked', 'songs.tabs.library')}
                    </motion.p>
                  </motion.div>
                </motion.div>
              </motion.div>
            </div>
            <motion.div
              className='mt-2 sm:mt-3 text-center space-y-0.5'
              whileHover={{ y: -2 }}
              transition={{ duration: 0.2 }}
            >
              <h4 className='font-semibold text-slate-400 text-xs sm:text-sm truncate group-hover:text-slate-300 transition-colors duration-300'>
                {song.title}
              </h4>
              <p className='text-xs text-slate-500 truncate group-hover:text-slate-400 transition-colors duration-300'>
                {song.artist}
              </p>
            </motion.div>
          </motion.div>
        }
      >
        {fullCard}
      </AccessGate>
    );
  }

  return fullCard;
});
