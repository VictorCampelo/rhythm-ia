'use client';

import { motion } from 'framer-motion';
import { Music } from 'lucide-react';
import Image from 'next/image';
import { memo } from 'react';
import { hoverVariants } from './tab-motion-variants';

export interface MusicCardProps {
  imageUrl: string | null | undefined;
  title: string;
  artist: string;
  onClick: () => void;
  onHoverStart?: () => void;
  onHoverEnd?: () => void;
  badgesLeft?: React.ReactNode;
  badgesRight?: React.ReactNode;
  /** Optional center overlay (e.g. Lock icon for locked state) */
  overlayCenter?: React.ReactNode;
  subtitle?: React.ReactNode;
  shouldReduceMotion?: boolean;
  imageError?: boolean;
  onImageError?: () => void;
  /** Optional priority for Image (e.g. for Collection) */
  imagePriority?: boolean;
  /** Optional extra class for the image container (e.g. opacity-50 for locked) */
  imageContainerClassName?: string;
}

export const MusicCard = memo(function MusicCard({
  imageUrl,
  title,
  artist,
  onClick,
  onHoverStart,
  onHoverEnd,
  badgesLeft,
  badgesRight,
  overlayCenter,
  subtitle,
  shouldReduceMotion = false,
  imageError = false,
  onImageError,
  imagePriority = false,
  imageContainerClassName,
}: MusicCardProps) {
  const showPlaceholder = imageError || !imageUrl;

  return (
    <motion.div
      variants={hoverVariants}
      whileHover={shouldReduceMotion ? undefined : 'hover'}
      whileTap={shouldReduceMotion ? undefined : 'tap'}
      onClick={onClick}
      onHoverStart={onHoverStart}
      onHoverEnd={onHoverEnd}
      className='cursor-pointer group relative'
    >
      <div className='relative w-full aspect-square max-w-[220px] mx-auto'>
        <div
          className={`absolute inset-0 bg-gradient-to-br from-slate-300 to-slate-500 rounded-full shadow-2xl group-hover:shadow-indigo-500/30 transition-shadow duration-300 ${imageContainerClassName ?? ''}`.trim()}
        >
          {showPlaceholder ? (
            <div className='w-full h-full rounded-full border-2 sm:border-4 border-slate-600/50 bg-slate-700 flex items-center justify-center'>
              <Music className='w-8 h-8 sm:w-12 sm:h-12 text-slate-400' />
            </div>
          ) : (
            <Image
              src={imageUrl}
              alt={title}
              fill
              priority={imagePriority}
              loading={imagePriority ? 'eager' : 'lazy'}
              className='object-cover rounded-full border-2 sm:border-4 border-slate-600/50 group-hover:border-indigo-400/60 transition-all duration-300 group-hover:scale-105'
              onError={onImageError}
            />
          )}
          <div className='absolute inset-0 rounded-full bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300' />
          {overlayCenter && (
            <div className='absolute inset-0 flex items-center justify-center rounded-full bg-black/60'>
              {overlayCenter}
            </div>
          )}

          {badgesLeft && (
            <div className='absolute top-1 left-1 sm:top-2 sm:left-2'>
              {badgesLeft}
            </div>
          )}
          {badgesRight && (
            <div className='absolute top-1 right-1 sm:top-2 sm:right-2'>
              {badgesRight}
            </div>
          )}
        </div>
      </div>

      <div className='mt-1.5 sm:mt-2 text-center space-y-0.5 sm:space-y-1'>
        <h4 className='font-semibold text-white text-xs sm:text-sm truncate group-hover:text-indigo-300 transition-colors duration-200'>
          {title}
        </h4>
        <p className='text-xs text-slate-400 truncate'>{artist}</p>
        {subtitle && <div className='text-xs text-slate-400'>{subtitle}</div>}
      </div>
    </motion.div>
  );
});
