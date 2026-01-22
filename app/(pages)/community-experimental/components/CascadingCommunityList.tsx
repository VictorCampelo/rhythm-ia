'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Play, Coins, Check } from 'lucide-react';
import Image from 'next/image';

interface CommunityMusicItem {
  _id: string;
  musicId: string;
  title: string;
  artist: string;
  creatorEmail: string;
  pointPrice: number;
  publishedAt: string;
  totalPurchases: number;
  totalEarnings: number;
  music: {
    songId: string;
    title: string;
    artist: string;
    genre: string;
    difficulty: string | number;
    imageUrl: string;
    musicUrl: string;
    duration?: number;
    bpm?: number;
  } | null;
  isInUserCollection: boolean;
}

interface CascadingCommunityListProps {
  musics: CommunityMusicItem[];
  selectedMusic: CommunityMusicItem | null;
  onSelect: (music: CommunityMusicItem) => void;
  onStartGame: (music: CommunityMusicItem, difficulty: any) => void;
  imageErrors: Set<string>;
  handleImageError: (musicId: string) => void;
}

export function CascadingCommunityList({
  musics,
  selectedMusic,
  onSelect,
  onStartGame,
  imageErrors,
  handleImageError,
}: CascadingCommunityListProps) {
  return (
    <div className='relative h-full overflow-y-auto p-2 md:p-4'>
      <AnimatePresence>
        {musics.map((item, index) => {
          if (!item.music) return null;
          
          const isSelected =
            selectedMusic?.musicId === item.musicId ||
            selectedMusic?._id === item._id;
          const hasImageError =
            imageErrors.has(item.musicId || item._id || '') ||
            !item.music.imageUrl;

          // Cascading effect - only for non-selected items, subtle
          const offsetX = isSelected ? 0 : Math.min(index * 3, 12);
          const offsetY = isSelected ? 0 : Math.min(index * 1.5, 6);
          const zIndex = isSelected ? 1000 : musics.length - index;

          return (
            <motion.div
              key={item._id || `music-${index}`}
              initial={{ opacity: 0, x: -30, y: 10 }}
              animate={{
                opacity: 1,
                x: offsetX,
                y: offsetY,
                scale: isSelected ? 1.08 : 1,
              }}
              exit={{ opacity: 0, x: -30 }}
              transition={{
                delay: index * 0.03,
                type: 'spring',
                stiffness: 150,
              }}
              style={{ zIndex }}
              className='relative mb-2 sm:mb-3 md:mb-4'
            >
              <motion.button
                onClick={() => onSelect(item)}
                whileHover={!isSelected ? { x: 4, scale: 1.02 } : {}}
                whileTap={{ scale: 0.98 }}
                className={`w-full text-left relative transition-all ${
                  isSelected
                    ? 'shadow-2xl shadow-emerald-500/50'
                    : 'shadow-lg shadow-black/20'
                }`}
              >
                <div
                  className={`relative h-20 sm:h-24 md:h-28 rounded-xl overflow-hidden transition-all ${
                    isSelected
                      ? 'ring-4 ring-emerald-400/90 shadow-2xl shadow-emerald-500/60 border-2 border-emerald-300/50'
                      : 'ring-1 ring-white/10'
                  }`}
                >
                  {/* Background Image */}
                  {hasImageError ? (
                    <div className='absolute inset-0 bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900' />
                  ) : (
                    <Image
                      src={item.music.imageUrl}
                      alt={item.music.title}
                      fill
                      className='object-cover'
                      onError={() => handleImageError(item.musicId || item._id || '')}
                    />
                  )}

                  {/* Overlay */}
                  <div
                    className={`absolute inset-0 transition-all ${
                      isSelected
                        ? 'bg-gradient-to-r from-emerald-500/90 to-teal-400/80'
                        : 'bg-gradient-to-r from-black/70 via-black/60 to-black/70'
                    }`}
                  />
                  
                  {/* Selected indicator */}
                  {isSelected && (
                    <div className='absolute top-2 right-2 z-20'>
                      <div className='w-3 h-3 bg-emerald-400 rounded-full shadow-lg shadow-emerald-400/50 animate-pulse' />
                    </div>
                  )}

                  {/* Content */}
                  <div className='relative z-10 h-full flex items-center justify-between p-4'>
                    <div className='flex-1 min-w-0'>
                      <h3
                        className={`font-bold text-lg mb-1 truncate ${
                          isSelected ? 'text-slate-900' : 'text-white'
                        }`}
                      >
                        {item.music.title}
                      </h3>
                      <p
                        className={`text-sm truncate mb-1 ${
                          isSelected ? 'text-slate-700' : 'text-slate-300'
                        }`}
                      >
                        {item.music.artist}
                      </p>
                      <div className='flex items-center gap-2 mt-1'>
                        <div className='flex items-center gap-1'>
                          <Coins className={`w-3 h-3 ${isSelected ? 'text-slate-700' : 'text-yellow-400'}`} />
                          <span className={`text-xs font-semibold ${isSelected ? 'text-slate-700' : 'text-yellow-400'}`}>
                            {item.pointPrice}
                          </span>
                        </div>
                        {item.isInUserCollection && (
                          <div className='flex items-center gap-1'>
                            <Check className={`w-3 h-3 ${isSelected ? 'text-slate-700' : 'text-emerald-400'}`} />
                            <span className={`text-xs ${isSelected ? 'text-slate-700' : 'text-emerald-400'}`}>
                              Owned
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Play Button */}
                    <motion.button
                      onClick={e => {
                        e.stopPropagation();
                        onStartGame(item, 'medium');
                      }}
                      whileHover={{ scale: 1.15 }}
                      whileTap={{ scale: 0.9 }}
                      className={`flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-lg transition-all ml-4 ${
                        isSelected
                          ? 'bg-slate-900/80 text-emerald-400 hover:bg-slate-900'
                          : 'bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm'
                      }`}
                    >
                      <Play className='w-5 h-5' />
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
