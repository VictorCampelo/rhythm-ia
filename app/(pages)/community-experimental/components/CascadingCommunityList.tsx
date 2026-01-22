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
    <div className='relative h-full overflow-y-auto p-2 md:p-4' style={{ paddingLeft: '25px', paddingRight: '25px' }}>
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
                scale: 1,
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
                animate={isSelected ? { x: 12 } : { x: 0 }}
                whileHover={!isSelected ? { x: 4 } : {}}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className={`w-full text-left relative transition-all ${
                  isSelected
                    ? 'shadow-xl shadow-emerald-500/40'
                    : 'shadow-md shadow-black/30'
                }`}
              >
                <div
                  className={`relative h-20 sm:h-24 md:h-28 rounded-xl overflow-hidden transition-all ${
                    isSelected
                      ? 'ring-2 ring-emerald-400/80 shadow-xl shadow-emerald-500/40'
                      : 'ring-1 ring-white/20'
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

                  {/* Overlay - More subtle and elegant */}
                  <div
                    className={`absolute right-0 bottom-0 transition-all ${
                      isSelected
                        ? 'bg-gradient-to-r from-emerald-500/40 via-emerald-500/30 to-teal-500/40'
                        : 'bg-gradient-to-r from-black/60 via-black/50 to-black/60'
                    }`}
                    style={{ width: '100%', height: '100%', left: 'unset', top: 'unset' }}
                  />
                  
                  {/* Selected indicator */}
                  {isSelected && (
                    <div className='absolute top-2 right-2 z-20'>
                      <div className='w-3 h-3 bg-emerald-400 rounded-full shadow-lg shadow-emerald-400/50 animate-pulse' />
                    </div>
                  )}

                  {/* Content */}
                  <div className='relative z-10 h-full flex items-center justify-between p-3 sm:p-4' style={{ textAlign: 'left', position: 'static', verticalAlign: 'middle' }}>
                    <div className='flex-1 min-w-0'>
                      <h3
                        className={`font-bold text-base sm:text-lg mb-0.5 sm:mb-1 truncate drop-shadow-lg ${
                          isSelected ? 'text-white' : 'text-white'
                        }`}
                      >
                        {item.music.title}
                      </h3>
                      <p
                        className={`text-xs sm:text-sm truncate mb-1 sm:mb-1.5 ${
                          isSelected ? 'text-slate-200' : 'text-slate-300'
                        }`}
                      >
                        {item.music.artist}
                      </p>
                      <div className='flex items-center gap-2 sm:gap-2.5 mt-1'>
                        <div className='flex items-center gap-1 px-1.5 py-0.5 bg-yellow-500/20 rounded-md backdrop-blur-sm border border-yellow-400/30'>
                          <Coins className={`w-3 h-3 ${isSelected ? 'text-yellow-300' : 'text-yellow-400'}`} />
                          <span className={`text-xs font-semibold ${isSelected ? 'text-yellow-300' : 'text-yellow-400'}`}>
                            {item.pointPrice}
                          </span>
                        </div>
                        {item.isInUserCollection && (
                          <div className='flex items-center gap-1 px-1.5 py-0.5 bg-emerald-500/20 rounded-md backdrop-blur-sm border border-emerald-400/30'>
                            <Check className={`w-3 h-3 ${isSelected ? 'text-emerald-300' : 'text-emerald-400'}`} />
                            <span className={`text-xs font-medium ${isSelected ? 'text-emerald-300' : 'text-emerald-400'}`}>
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
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      className={`flex-shrink-0 w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg transition-all ml-3 sm:ml-4 shadow-lg ${
                        isSelected
                          ? 'bg-emerald-500/90 text-white hover:bg-emerald-500 border border-emerald-400/50'
                          : 'bg-white/30 text-white hover:bg-white/40 backdrop-blur-md border border-white/20'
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
