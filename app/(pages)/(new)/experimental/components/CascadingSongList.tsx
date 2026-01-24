'use client';

import { Music as MusicType } from '@/lib/types/collections';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { AnimatePresence, motion } from 'framer-motion';
import { Play, Crown, Music as MusicIcon, Lock } from 'lucide-react';
import Image from 'next/image';
import { useAccessControl } from '@/hooks/use-access-control';

interface CascadingSongListProps {
  songs: MusicType[];
  selectedSong: MusicType | null;
  onSelect: (song: MusicType) => void;
  onStartGame: (music: MusicType, difficulty: Difficulty) => void;
  imageErrors: Set<string>;
  handleImageError: (songId: string) => void;
}

export function CascadingSongList({
  songs,
  selectedSong,
  onSelect,
  onStartGame,
  imageErrors,
  handleImageError,
}: CascadingSongListProps) {
  const { isPremium, isPremiumPlus } = useAccessControl();

  const canAccessSong = (song: MusicType): boolean => {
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

    if (song.isExclusive) {
      return isPremium() || isPremiumPlus();
    }

    if (song.isPremium) {
      return isPremium() || isPremiumPlus();
    }

    return true;
  };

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
        <div className='absolute top-1 left-1 sm:top-2 sm:left-2 z-20'>
          <div className='bg-gradient-to-r from-purple-500/40 to-pink-500/40 backdrop-blur-sm border border-purple-400/60 rounded-full w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center shadow-lg'>
            <Crown className='w-3 h-3 sm:w-4 sm:h-4 text-purple-200' />
          </div>
        </div>
      );
    }

    if (isPremiumSong(song)) {
      return (
        <div className='absolute top-1 left-1 sm:top-2 sm:left-2 z-20'>
          <div className='bg-gradient-to-r from-yellow-500/40 to-orange-500/40 backdrop-blur-sm border border-yellow-400/60 rounded-full w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center shadow-lg'>
            <MusicIcon className='w-3 h-3 sm:w-4 sm:h-4 text-yellow-200' />
          </div>
        </div>
      );
    }

    return null;
  };
  return (
    <div className='relative h-full overflow-y-auto p-6'>
      <AnimatePresence>
        {songs.map((song, index) => {
          const isSelected =
            selectedSong?.songId === song.songId ||
            selectedSong?._id?.toString() === song._id?.toString();
          const hasImageError =
            imageErrors.has(song.songId || song._id?.toString() || '') ||
            !song.imageUrl;
          const hasAccess = canAccessSong(song);
          const isLocked = !hasAccess;

          // Cascading effect - each item offset more
          const offsetX = index * 8;
          const offsetY = index * 4;
          const zIndex = isSelected ? 9999 : songs.length - index;

          return (
            <motion.div
              key={song._id?.toString() || song.songId || `song-${index}`}
              initial={{ opacity: 0, x: -50, y: 20 }}
              animate={{
                opacity: 1,
                x: offsetX,
                y: offsetY,
              }}
              exit={{ opacity: 0, x: -50 }}
              transition={{
                delay: index * 0.05,
                type: 'spring',
                stiffness: 100,
              }}
              style={{ zIndex }}
              className='relative mb-2 sm:mb-3'
            >
              <motion.button
                onClick={() => onSelect(song)}
                animate={isSelected ? { x: 12 } : { x: 0 }}
                whileHover={!isSelected ? { x: 4 } : {}}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className={`w-full text-left relative ${
                  isSelected
                    ? 'shadow-lg shadow-emerald-500/30'
                    : 'shadow-lg shadow-black/20'
                }`}
              >
                {/* Card with background image */}
                <div
                  className={`relative h-16 sm:h-18 md:h-20 rounded-xl overflow-hidden transition-all ring-1 ${
                    isSelected ? 'ring-emerald-400/60' : 'ring-white/10'
                  }`}
                >
                  {/* Background Image */}
                  {hasImageError ? (
                    <div className='absolute inset-0 bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900' />
                  ) : (
                    <Image
                      src={song.imageUrl}
                      alt={song.title}
                      fill
                      className='object-cover'
                      onError={() =>
                        handleImageError(
                          song.songId || song._id?.toString() || ''
                        )
                      }
                    />
                  )}

                  {/* Overlay */}
                  <div
                    className={`absolute inset-0 transition-all ${
                      isSelected
                        ? 'bg-gradient-to-r from-emerald-500/60 to-emerald-400/50'
                        : isLocked
                          ? 'bg-gradient-to-r from-black/80 via-black/70 to-black/80'
                          : 'bg-gradient-to-r from-black/70 via-black/60 to-black/70'
                    }`}
                  />

                  {/* Premium/Exclusive Badge */}
                  {getPremiumBadge(song)}

                  {/* Content */}
                  <div className='relative z-10 h-full flex items-center justify-between p-2 sm:p-3 md:p-4'>
                    <div className='flex-1 min-w-0'>
                      <h3
                        className={`font-bold text-base sm:text-lg mb-0.5 sm:mb-1 truncate ${
                          isSelected ? 'text-white' : 'text-white'
                        }`}
                      >
                        {song.title}
                      </h3>
                      <p
                        className={`text-xs sm:text-sm truncate ${
                          isSelected ? 'text-slate-200' : 'text-slate-300'
                        }`}
                      >
                        {song.artist}
                      </p>
                      {song.isPremium && (
                        <span className='inline-block mt-0.5 sm:mt-1 px-1.5 sm:px-2 py-0.5 bg-green-500/90 text-white text-[10px] sm:text-xs rounded font-semibold'>
                          RANKED
                        </span>
                      )}
                    </div>

                    {/* Play Button */}
                    <motion.button
                      onClick={e => {
                        e.stopPropagation();
                        if (!isLocked) {
                          onStartGame(song, 'medium');
                        }
                      }}
                      whileHover={!isLocked ? { scale: 1.15 } : {}}
                      whileTap={!isLocked ? { scale: 0.9 } : {}}
                      disabled={isLocked}
                      className={`flex-shrink-0 w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg transition-all ml-2 sm:ml-4 ${
                        isLocked
                          ? 'bg-slate-700/50 text-slate-400 cursor-not-allowed opacity-50'
                          : isSelected
                            ? 'bg-emerald-500/80 text-white hover:bg-emerald-500'
                            : 'bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm'
                      }`}
                    >
                      {isLocked ? (
                        <Lock className='w-4 h-4 sm:w-5 sm:h-5' />
                      ) : (
                        <Play className='w-4 h-4 sm:w-5 sm:h-5' />
                      )}
                    </motion.button>
                  </div>
                </div>
              </motion.button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
