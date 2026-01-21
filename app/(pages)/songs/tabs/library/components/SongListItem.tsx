'use client';

import { Music as MusicType } from '@/lib/types/collections';
import { motion } from 'framer-motion';
import { Lock } from 'lucide-react';
import Image from 'next/image';

interface SongListItemProps {
  song: MusicType;
  isSelected: boolean;
  onClick: () => void;
  imageErrors: Set<string>;
  handleImageError: (songId: string) => void;
}

export function SongListItem({
  song,
  isSelected,
  onClick,
  imageErrors,
  handleImageError,
}: SongListItemProps) {
  const hasImageError =
    imageErrors.has(song.songId || song._id?.toString() || '') ||
    !song.imageUrl;

  return (
    <motion.button
      onClick={onClick}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      whileHover={{ x: 4 }}
      className={`w-full text-left p-4 rounded-lg transition-all ${
        isSelected
          ? 'bg-yellow-500/90 shadow-lg shadow-yellow-500/30'
          : 'bg-slate-800/40 hover:bg-slate-800/60'
      }`}
    >
      <div className='flex items-center gap-4'>
        {/* Circular Icon with Lock */}
        <div className='relative w-16 h-16 flex-shrink-0'>
          <div
            className={`w-full h-full rounded-full overflow-hidden border-2 ${
              isSelected
                ? 'border-yellow-400/60 ring-2 ring-yellow-400/30'
                : 'border-slate-700/50'
            }`}
          >
            {hasImageError ? (
              <div className='w-full h-full bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center'>
                <span className='text-slate-400 text-xl font-bold'>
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
          {/* Lock Icon Overlay */}
          <div className='absolute inset-0 flex items-center justify-center bg-slate-900/60 rounded-full'>
            <Lock className='w-6 h-6 text-slate-300' />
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
            className={`text-sm mb-1 truncate ${
              isSelected ? 'text-slate-700' : 'text-slate-300'
            }`}
          >
            {song.artist}
          </p>
          <div
            className={`text-xs ${
              isSelected ? 'text-slate-600' : 'text-slate-400'
            }`}
          >
            <p>永久开启</p>
            <p>奖励硬币、好感度礼物</p>
          </div>
        </div>
      </div>
    </motion.button>
  );
}
