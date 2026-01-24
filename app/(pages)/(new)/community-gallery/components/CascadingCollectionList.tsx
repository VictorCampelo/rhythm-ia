'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Play, Trophy } from 'lucide-react';
import Image from 'next/image';

interface CommunityMusic {
  _id: string;
  musicId: string;
  title: string;
  artist: string;
  creatorEmail: string;
  pointPrice: number;
  publishedAt: string;
  publishedBy: string;
  totalPurchases: number;
  totalEarnings: number;
  status: 'published' | 'archived';
  music: {
    songId: string;
    title: string;
    artist: string;
    genre: string;
    imageUrl: string;
    musicUrl: string;
    jsonUrl: string;
    difficulty?: string | number;
    duration?: number;
    bpm?: number;
  } | null;
  isInUserCollection: boolean;
}

interface CascadingCollectionListProps {
  musics: CommunityMusic[];
  selectedMusic: CommunityMusic | null;
  onSelect: (music: CommunityMusic) => void;
  onPurchase: (music: CommunityMusic) => void;
  imageErrors: Set<string>;
  handleImageError: (songId: string) => void;
}

export function CascadingCollectionList({
  musics,
  selectedMusic,
  onSelect,
  onPurchase,
  imageErrors,
  handleImageError,
}: CascadingCollectionListProps) {
  return (
    <div className='relative h-full overflow-y-auto p-4'>
      <AnimatePresence>
        {musics.map((music, index) => {
          const isSelected = selectedMusic?.musicId === music.musicId;
          const offsetX = isSelected ? 0 : Math.min(index * 3, 12);
          const offsetY = isSelected ? 0 : Math.min(index * 1.5, 6);
          const zIndex = isSelected ? 1000 : musics.length - index;
          const hasImageError =
            imageErrors.has(music.musicId) || !music.music?.imageUrl;
          const isOwned = music.isInUserCollection;
          const isFree = !music.pointPrice || music.pointPrice === 0;

          return (
            <motion.div
              key={music.musicId}
              initial={{ opacity: 0, x: -30, y: 10 }}
              animate={{
                opacity: 1,
                x: offsetX,
                y: offsetY,
                scale: isSelected ? 1.05 : 1,
              }}
              exit={{ opacity: 0, x: -30 }}
              transition={{
                delay: index * 0.03,
                type: 'spring',
                stiffness: 150,
              }}
              style={{ zIndex }}
              className='relative mb-3'
            >
              <motion.div
                onClick={() => onSelect(music)}
                whileHover={!isSelected ? { x: 4, scale: 1.02 } : {}}
                whileTap={{ scale: 0.98 }}
                className={`w-full text-left relative transition-all cursor-pointer ${
                  isSelected
                    ? 'shadow-2xl shadow-indigo-500/50'
                    : 'shadow-lg shadow-black/20'
                }`}
              >
                <div
                  className={`relative h-16 sm:h-18 md:h-20 rounded-xl overflow-hidden transition-all ${
                    isSelected
                      ? 'ring-4 ring-indigo-400/90 shadow-2xl shadow-indigo-500/60 border-2 border-indigo-300/50'
                      : 'ring-1 ring-white/10'
                  }`}
                >
                  {/* Background Image */}
                  {hasImageError ? (
                    <div className='absolute inset-0 bg-gradient-to-br from-indigo-700 via-purple-800 to-indigo-900' />
                  ) : (
                    <Image
                      src={music.music?.imageUrl || ''}
                      alt={music.music?.title || music.title}
                      fill
                      className='object-cover'
                      onError={() => handleImageError(music.musicId)}
                    />
                  )}

                  {/* Overlay */}
                  <div
                    className={`absolute inset-0 ${
                      isSelected
                        ? 'bg-gradient-to-r from-indigo-500/80 to-purple-500/70'
                        : 'bg-gradient-to-r from-black/70 via-black/60 to-black/70'
                    }`}
                  />

                  {/* Content */}
                  <div className='relative z-10 flex items-center justify-between h-full p-3'>
                    <div className='flex-1 min-w-0'>
                      <h3
                        className={`font-bold text-sm mb-1 truncate ${
                          isSelected ? 'text-slate-900' : 'text-white'
                        }`}
                      >
                        {music.music?.title || music.title}
                      </h3>
                      <p
                        className={`text-xs truncate mb-1 ${
                          isSelected ? 'text-slate-700' : 'text-slate-300'
                        }`}
                      >
                        {music.music?.artist || music.artist}
                      </p>
                      <div className='flex items-center gap-2 text-xs flex-wrap'>
                        <span
                          className={`px-2 py-0.5 rounded ${
                            isSelected
                              ? 'bg-slate-900/30 text-slate-700'
                              : 'bg-indigo-500/20 text-indigo-300'
                          }`}
                        >
                          {music.music?.genre || 'Unknown'}
                        </span>
                        {music.pointPrice > 0 && (
                          <span
                            className={`px-2 py-0.5 rounded flex items-center gap-1 ${
                              isSelected
                                ? 'bg-yellow-500/30 text-yellow-700'
                                : 'bg-yellow-500/20 text-yellow-300'
                            }`}
                          >
                            <Trophy className='w-3 h-3' />
                            {music.pointPrice} pts
                          </span>
                        )}
                        {isOwned && (
                          <span
                            className={`px-2 py-0.5 rounded flex items-center gap-1 ${
                              isSelected
                                ? 'bg-green-500/30 text-green-700'
                                : 'bg-green-500/20 text-green-300'
                            }`}
                          >
                            Owned
                          </span>
                        )}
                      </div>
                    </div>

                    <motion.button
                      onClick={e => {
                        e.stopPropagation();
                        if (isOwned || isFree) {
                          // Can play
                        } else {
                          onPurchase(music);
                        }
                      }}
                      whileHover={{ scale: 1.15 }}
                      whileTap={{ scale: 0.9 }}
                      className={`flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-lg transition-all ml-3 ${
                        isSelected
                          ? 'bg-slate-900/80 text-indigo-400 hover:bg-slate-900'
                          : 'bg-indigo-500/30 text-indigo-300 hover:bg-indigo-500/40 backdrop-blur-sm'
                      }`}
                    >
                      <Play className='w-4 h-4' />
                    </motion.button>
                  </div>

                  {/* Selected indicator */}
                  {isSelected && (
                    <div className='absolute top-2 right-2 z-20'>
                      <div className='w-3 h-3 bg-indigo-400 rounded-full shadow-lg shadow-indigo-400/50 animate-pulse' />
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
