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
    <div className='space-y-3'>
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
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{
                delay: index * 0.05,
                duration: 0.3,
              }}
            >
              <motion.button
                onClick={() => onSelect(item)}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full text-left relative transition-all rounded-lg overflow-hidden ${
                  isSelected
                    ? 'ring-2 ring-emerald-400 shadow-lg shadow-emerald-500/30'
                    : 'ring-1 ring-slate-700/50 hover:ring-emerald-500/30 shadow-md hover:shadow-lg'
                }`}
              >
                {/* Product Card */}
                <div className='relative h-20 sm:h-24 md:h-28 overflow-hidden bg-slate-800'>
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
                        ? 'bg-gradient-to-r from-emerald-900/70 via-emerald-900/40 to-transparent'
                        : 'bg-gradient-to-r from-black/70 via-black/50 to-transparent'
                    }`}
                  />

                  {/* Badges */}
                  <div className='absolute top-2 left-2 flex flex-col gap-1 z-10'>
                    {newBadge && (
                      <div className='px-1.5 py-0.5 bg-gradient-to-r from-blue-500 to-cyan-500 rounded text-white text-[10px] font-bold shadow-lg flex items-center gap-0.5'>
                        <Sparkles className='w-2 h-2' />
                        NEW
                      </div>
                    )}
                    {popularBadge && (
                      <div className='px-1.5 py-0.5 bg-gradient-to-r from-orange-500 to-red-500 rounded text-white text-[10px] font-bold shadow-lg flex items-center gap-0.5'>
                        <TrendingUp className='w-2 h-2' />
                        HOT
                      </div>
                    )}
                  </div>

                  {/* Selected Indicator */}
                  {isSelected && (
                    <div className='absolute top-2 right-2 z-10'>
                      <div className='w-2 h-2 bg-emerald-400 rounded-full shadow-lg shadow-emerald-400/50 animate-pulse' />
                    </div>
                  )}

                  {/* Content Overlay */}
                  <div className='absolute inset-0 flex items-center justify-between p-3 z-10'>
                    {/* Title and Artist */}
                    <div className='flex-1 min-w-0'>
                      <h3 className='font-bold text-sm md:text-base text-white mb-0.5 line-clamp-1 drop-shadow-lg'>
                        {item.music.title}
                      </h3>
                      <p className='text-xs text-slate-200 line-clamp-1'>
                        {item.music.artist}
                      </p>
                    </div>

                    {/* Right Side Info */}
                    <div className='flex items-center gap-2 flex-shrink-0'>
                      {/* Price */}
                      <div className='flex items-center gap-1 px-2 py-1 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-lg backdrop-blur-sm border border-yellow-400/30'>
                        <Coins className='w-3 h-3 text-yellow-300' />
                        <span className='text-sm font-bold text-yellow-300'>
                          {item.pointPrice}
                        </span>
                      </div>

                      {/* Owned Badge */}
                      {item.isInUserCollection && (
                        <div className='px-2 py-1 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-lg shadow-lg flex items-center gap-1'>
                          <Check className='w-3 h-3 text-white' />
                          <span className='text-[10px] font-bold text-white'>OWNED</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.button>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {musics.length === 0 && (
        <div className='flex flex-col items-center justify-center py-12'>
          <ShoppingBag className='w-12 h-12 text-slate-500 mb-3' />
          <p className='text-slate-400 text-sm font-medium'>No products found</p>
          <p className='text-slate-500 text-xs mt-1'>Try adjusting your filters</p>
        </div>
      )}
    </div>
  );
}
