'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Play, Coins, Check, ShoppingBag, TrendingUp, Sparkles, Users } from 'lucide-react';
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
  const isNew = (publishedAt: string) => {
    const daysSincePublished = (Date.now() - new Date(publishedAt).getTime()) / (1000 * 60 * 60 * 24);
    return daysSincePublished < 7;
  };

  const isPopular = (purchases: number) => {
    return purchases >= 10;
  };

  return (
    <div className='relative h-full overflow-y-auto p-3 md:p-4'>
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3 md:gap-4'>
        <AnimatePresence>
          {musics.map((item, index) => {
            if (!item.music) return null;
            
            const isSelected =
              selectedMusic?.musicId === item.musicId ||
              selectedMusic?._id === item._id;
            const hasImageError =
              imageErrors.has(item.musicId || item._id || '') ||
              !item.music.imageUrl;

            const newBadge = isNew(item.publishedAt);
            const popularBadge = isPopular(item.totalPurchases || 0);

            return (
              <motion.div
                key={item._id || `music-${index}`}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{
                  delay: index * 0.05,
                  type: 'spring',
                  stiffness: 200,
                }}
                className='relative'
              >
                <motion.button
                  onClick={() => onSelect(item)}
                  whileHover={{ y: -4, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`w-full text-left relative transition-all rounded-xl overflow-hidden ${
                    isSelected
                      ? 'ring-2 ring-emerald-400 shadow-xl shadow-emerald-500/50'
                      : 'ring-1 ring-slate-700/50 hover:ring-emerald-500/30 shadow-lg hover:shadow-xl'
                  }`}
                >
                  {/* Product Card */}
                  <div className='relative aspect-[4/3] overflow-hidden bg-slate-800'>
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

                    {/* Overlay Gradient */}
                    <div
                      className={`absolute inset-0 transition-all ${
                        isSelected
                          ? 'bg-gradient-to-t from-emerald-900/80 via-emerald-900/40 to-transparent'
                          : 'bg-gradient-to-t from-black/80 via-black/50 to-transparent'
                      }`}
                    />

                    {/* Badges */}
                    <div className='absolute top-2 left-2 flex flex-col gap-1.5 z-10'>
                      {newBadge && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className='px-2 py-1 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-md text-white text-[10px] font-bold shadow-lg flex items-center gap-1'
                        >
                          <Sparkles className='w-2.5 h-2.5' />
                          NEW
                        </motion.div>
                      )}
                      {popularBadge && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className='px-2 py-1 bg-gradient-to-r from-orange-500 to-red-500 rounded-md text-white text-[10px] font-bold shadow-lg flex items-center gap-1'
                        >
                          <TrendingUp className='w-2.5 h-2.5' />
                          HOT
                        </motion.div>
                      )}
                    </div>

                    {/* Selected Indicator */}
                    {isSelected && (
                      <div className='absolute top-2 right-2 z-10'>
                        <div className='w-3 h-3 bg-emerald-400 rounded-full shadow-lg shadow-emerald-400/50 animate-pulse' />
                      </div>
                    )}

                    {/* Content Overlay */}
                    <div className='absolute inset-0 flex flex-col justify-end p-3 md:p-4 z-10'>
                      {/* Title and Artist */}
                      <div className='mb-2'>
                        <h3 className='font-bold text-base md:text-lg text-white mb-1 line-clamp-1 drop-shadow-lg'>
                          {item.music.title}
                        </h3>
                        <p className='text-xs md:text-sm text-slate-200 line-clamp-1'>
                          {item.music.artist}
                        </p>
                      </div>

                      {/* Bottom Info Bar */}
                      <div className='flex items-center justify-between gap-2 mt-auto pt-2 border-t border-white/10'>
                        {/* Price */}
                        <div className='flex items-center gap-1.5 px-2.5 py-1.5 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-lg backdrop-blur-sm border border-yellow-400/30'>
                          <Coins className='w-3.5 h-3.5 text-yellow-300' />
                          <span className='text-sm font-bold text-yellow-300'>
                            {item.pointPrice}
                          </span>
                        </div>

                        {/* Stats */}
                        <div className='flex items-center gap-2 text-xs text-slate-300'>
                          {item.totalPurchases > 0 && (
                            <div className='flex items-center gap-1'>
                              <Users className='w-3 h-3' />
                              <span>{item.totalPurchases}</span>
                            </div>
                          )}
                          {item.music.genre && (
                            <span className='px-2 py-0.5 bg-slate-700/50 rounded text-slate-300'>
                              {item.music.genre}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Owned Badge */}
                    {item.isInUserCollection && (
                      <div className='absolute bottom-2 right-2 z-10'>
                        <div className='px-2.5 py-1 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-lg shadow-lg flex items-center gap-1.5'>
                          <Check className='w-3 h-3 text-white' />
                          <span className='text-[10px] font-bold text-white'>OWNED</span>
                        </div>
                      </div>
                    )}

                    {/* Quick Action Button */}
                    {!item.isInUserCollection && (
                      <motion.div
                        className='absolute top-1/2 right-2 transform -translate-y-1/2 z-10'
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelect(item);
                        }}
                      >
                        <div className='w-10 h-10 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 flex items-center justify-center shadow-xl shadow-emerald-500/50 border-2 border-white/20'>
                          <ShoppingBag className='w-4 h-4 text-white' />
                        </div>
                      </motion.div>
                    )}
                  </div>
                </motion.button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {musics.length === 0 && (
        <div className='flex flex-col items-center justify-center h-full py-12'>
          <ShoppingBag className='w-16 h-16 text-slate-500 mb-4' />
          <p className='text-slate-400 text-lg font-medium'>No products found</p>
          <p className='text-slate-500 text-sm mt-1'>Try adjusting your filters</p>
        </div>
      )}
    </div>
  );
}
