'use client';

import { Music as MusicType } from '@/lib/types/collections';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import Image from 'next/image';

interface GameLikeSongListItemProps {
  song: MusicType;
  isSelected: boolean;
  onClick: () => void;
  imageErrors: Set<string>;
  handleImageError: (songId: string) => void;
  onStartGame: (music: MusicType, difficulty: Difficulty) => void;
}

export function GameLikeSongListItem({
  song,
  isSelected,
  onClick,
  imageErrors,
  handleImageError,
  onStartGame,
}: GameLikeSongListItemProps) {
  const hasImageError =
    imageErrors.has(song.songId || song._id?.toString() || '') ||
    !song.imageUrl;

  const isLocked = false; // Never lock songs

  return (
    <motion.button
      onClick={onClick}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      whileHover={{ x: 4, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`w-full text-left p-4 rounded-lg transition-all relative overflow-hidden ${
        isSelected
          ? 'bg-yellow-500/90 shadow-2xl shadow-yellow-500/40 border-2 border-yellow-400/60'
          : 'bg-slate-800/50 hover:bg-slate-800/70 border border-blue-500/20'
      }`}
    >
      {/* Glow effect for selected */}
      {isSelected && (
        <motion.div
          animate={{
            boxShadow: [
              '0 0 20px rgba(234, 179, 8, 0.5)',
              '0 0 40px rgba(234, 179, 8, 0.7)',
              '0 0 20px rgba(234, 179, 8, 0.5)',
            ],
          }}
          transition={{ duration: 2, repeat: Infinity }}
          className='absolute inset-0 rounded-lg'
        />
      )}

      <div className='flex items-center gap-4 relative z-10'>
        {/* Square Icon with Lock */}
        <div className='relative w-20 h-20 flex-shrink-0'>
          <div
            className={`w-full h-full rounded-lg overflow-hidden border-2 ${
              isSelected
                ? 'border-yellow-400/80 ring-2 ring-yellow-400/40'
                : 'border-blue-500/40'
            }`}
          >
            {hasImageError ? (
              <div className='w-full h-full bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900 flex items-center justify-center'>
                <span className='text-slate-400 text-2xl font-bold'>
                  {song.title[0]?.toUpperCase() || '?'}
                </span>
              </div>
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
          </div>
        </div>

        {/* Text Content */}
        <div className='flex-1 min-w-0'>
          <h3
            className={`font-bold text-lg mb-1 truncate ${
              isSelected ? 'text-slate-900' : 'text-white'
            }`}
          >
            {song.title}
          </h3>
          <p
            className={`text-sm mb-2 truncate ${
              isSelected ? 'text-slate-700' : 'text-slate-300'
            }`}
          >
            {song.artist}
          </p>
          {song.genre && (
            <div
              className={`text-xs ${
                isSelected ? 'text-slate-600' : 'text-slate-400'
              }`}
            >
              <span className='px-2 py-0.5 bg-blue-500/20 text-blue-300 rounded'>
                {song.genre}
              </span>
            </div>
          )}
        </div>

        {/* Play Button */}
        <motion.button
          onClick={e => {
            e.stopPropagation();
            onStartGame(song, 'medium');
          }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className={`flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-lg transition-all ${
            isSelected
              ? 'bg-slate-900/80 text-yellow-400 hover:bg-slate-900'
              : 'bg-blue-500/30 text-blue-300 hover:bg-blue-500/40 border border-blue-400/30'
          }`}
        >
          <Play className='w-5 h-5' />
        </motion.button>
      </div>
    </motion.button>
  );
}
