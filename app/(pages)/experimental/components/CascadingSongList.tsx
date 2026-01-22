'use client';

import { Music as MusicType } from '@/lib/types/collections';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { AnimatePresence, motion } from 'framer-motion';
import { Play } from 'lucide-react';
import Image from 'next/image';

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

          // Cascading effect - each item offset more
          const offsetX = index * 8;
          const offsetY = index * 4;
          const zIndex = songs.length - index;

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
                whileHover={{ x: 8, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full text-left relative ${
                  isSelected
                    ? 'shadow-2xl shadow-yellow-500/30'
                    : 'shadow-lg shadow-black/20'
                }`}
              >
                {/* Card with background image */}
                <div
                  className={`relative h-20 sm:h-24 md:h-28 rounded-xl overflow-hidden ${
                    isSelected
                      ? 'ring-2 ring-yellow-400/60'
                      : 'ring-1 ring-white/10'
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
                        handleImageError(song.songId || song._id?.toString() || '')
                      }
                    />
                  )}

                  {/* Overlay */}
                  <div
                    className={`absolute inset-0 ${
                      isSelected
                        ? 'bg-gradient-to-r from-yellow-500/80 to-yellow-400/70'
                        : 'bg-gradient-to-r from-black/70 via-black/60 to-black/70'
                    }`}
                  />

                  {/* Content */}
                  <div className='relative z-10 h-full flex items-center justify-between p-2 sm:p-3 md:p-4'>
                    <div className='flex-1 min-w-0'>
                      <h3
                        className={`font-bold text-base sm:text-lg mb-0.5 sm:mb-1 truncate ${
                          isSelected ? 'text-slate-900' : 'text-white'
                        }`}
                      >
                        {song.title}
                      </h3>
                      <p
                        className={`text-xs sm:text-sm truncate ${
                          isSelected ? 'text-slate-700' : 'text-slate-300'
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
                        onStartGame(song, 'medium');
                      }}
                      whileHover={{ scale: 1.15 }}
                      whileTap={{ scale: 0.9 }}
                      className={`flex-shrink-0 w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg transition-all ml-2 sm:ml-4 ${
                        isSelected
                          ? 'bg-slate-900/80 text-yellow-400 hover:bg-slate-900'
                          : 'bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm'
                      }`}
                    >
                      <Play className='w-4 h-4 sm:w-5 sm:h-5' />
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
