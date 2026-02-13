'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Music } from 'lucide-react';
import { memo, useEffect, useState } from 'react';
import { MusicCardImageContainer } from './MusicCardImageContainer';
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
  overlayCenter?: React.ReactNode;
  subtitle?: React.ReactNode;
  shouldReduceMotion?: boolean;
  imageError?: boolean;
  onImageError?: () => void;
  imagePriority?: boolean;
  imageContainerClassName?: string;
  // Game statistics
  precision?: number;
  bestScore?: number;
  rank?: string;
}

const FloatingNote = ({
  delay,
  direction,
}: {
  delay: number;
  direction: number;
}) => (
  <motion.div
    className='absolute text-indigo-400/60'
    initial={{ opacity: 0, y: 0, x: direction * 10 }}
    animate={{
      opacity: [0, 0.8, 0],
      y: [-20, -60],
      x: [direction * 10, direction * 30],
      rotate: [0, direction * 20],
    }}
    transition={{
      duration: 2,
      delay,
      repeat: Infinity,
      repeatDelay: 3,
      ease: 'easeOut',
    }}
  >
    <Music className='w-3 h-3' />
  </motion.div>
);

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
  precision,
  bestScore,
  rank,
}: MusicCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [particles, setParticles] = useState<
    { id: number; x: number; y: number; delay: number }[]
  >([]);

  useEffect(() => {
    if (!shouldReduceMotion) {
      const newParticles = Array.from({ length: 8 }, (_, i) => ({
        id: i,
        x: Math.cos((i / 8) * Math.PI * 2) * 120 + 50,
        y: Math.sin((i / 8) * Math.PI * 2) * 120 + 50,
        delay: i * 0.2,
      }));
      setParticles(newParticles);
    }
  }, [shouldReduceMotion]);

  const handleHoverStart = () => {
    setIsHovered(true);
    onHoverStart?.();
  };

  const handleHoverEnd = () => {
    setIsHovered(false);
    onHoverEnd?.();
  };

  return (
    <motion.div
      variants={hoverVariants}
      whileHover={shouldReduceMotion ? undefined : 'hover'}
      whileTap={shouldReduceMotion ? undefined : 'tap'}
      onClick={onClick}
      onHoverStart={handleHoverStart}
      onHoverEnd={handleHoverEnd}
      className='cursor-pointer group relative'
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      style={{
        backfaceVisibility: 'hidden',
        transform: 'translateZ(0)',
      }}
    >
      {/* Glow effect behind card */}
      <motion.div
        className='absolute inset-0 -z-10 rounded-full blur-2xl pointer-events-none'
        initial={{ opacity: 0 }}
        animate={{
          opacity: isHovered ? 0.3 : 0,
        }}
        transition={{ duration: 0.3 }}
        style={{
          background:
            'linear-gradient(135deg, #6366f1 0%, #a855f7 50%, #ec4899 100%)',
        }}
      />

      <div className='relative w-full aspect-square max-w-[220px] mx-auto'>
        {/* Floating music notes */}
        {!shouldReduceMotion && isHovered && (
          <>
            <FloatingNote delay={0} direction={-1} />
            <FloatingNote delay={0.5} direction={1} />
            <FloatingNote delay={1} direction={-1} />
          </>
        )}

        {/* Rotating ring */}
        <motion.div
          className='absolute inset-[-4px] rounded-full'
          style={{
            background:
              'conic-gradient(from 0deg, transparent, #6366f1, #a855f7, #ec4899, transparent)',
          }}
          animate={
            !shouldReduceMotion && isHovered
              ? { rotate: 360, opacity: 0.8 }
              : { rotate: 0, opacity: 0 }
          }
          transition={{
            rotate: { duration: 3, repeat: Infinity, ease: 'linear' },
            opacity: { duration: 0.3 },
          }}
        />

        {/* Badges - positioned outside/above the circle */}
        {(badgesLeft || badgesRight) && (
          <div className='absolute -top-1 left-0 right-0 z-30 flex justify-between items-center px-2'>
            {badgesLeft && (
              <motion.div
                className='flex gap-1'
                whileHover={{ scale: 1.1 }}
                transition={{ type: 'spring', stiffness: 400 }}
              >
                {badgesLeft}
              </motion.div>
            )}
            {badgesRight && (
              <motion.div
                className='ml-auto'
                whileHover={{ scale: 1.1 }}
                transition={{ type: 'spring', stiffness: 400 }}
              >
                {badgesRight}
              </motion.div>
            )}
          </div>
        )}

        {/* Main image container */}
        <MusicCardImageContainer
          imageUrl={imageUrl}
          title={title}
          isHovered={isHovered}
          shouldReduceMotion={shouldReduceMotion}
          imageError={imageError}
          onImageError={onImageError}
          imagePriority={imagePriority}
          imageContainerClassName={imageContainerClassName}
          overlayCenter={overlayCenter}
          particles={particles}
        />

        <AnimatePresence>
          {isHovered &&
            (precision !== undefined ||
              bestScore !== undefined ||
              rank !== undefined) && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 5 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className='absolute bottom-2 left-2 right-2 bg-slate-950/80 backdrop-blur-md rounded-lg border border-white/10 overflow-hidden shadow-xl z-20 pointer-events-none'
              >
                <div className='grid grid-cols-3 divide-x divide-white/10 relative'>
                  {[
                    {
                      label: 'ACC',
                      value:
                        precision !== undefined && precision > 0
                          ? `${precision}%`
                          : '--%',
                      color: 'text-cyan-400',
                    },
                    {
                      label: 'BEST',
                      value:
                        bestScore !== undefined && bestScore > 0
                          ? `${bestScore.toLocaleString()}`
                          : '0',
                      color: 'text-yellow-400',
                    },
                    {
                      label: 'RANK',
                      value: rank && rank !== '-' ? rank : '-',
                      color: 'text-fuchsia-400',
                    },
                  ].map(({ label, value, color }) => (
                    <div
                      key={label}
                      className='flex flex-col items-center py-1 px-0.5'
                    >
                      <span className='text-[6px] text-slate-500 uppercase font-bold tracking-tighter'>
                        {label}
                      </span>
                      <span
                        className={`${color} text-[9px] font-black leading-none`}
                      >
                        {value}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
        </AnimatePresence>
      </div>

      {/* Text content */}
      <div className='mt-2 text-center px-1'>
        <h4
          className={`font-black text-xs sm:text-sm truncate transition-all duration-300 tracking-wide ${
            isHovered
              ? 'text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-yellow-400'
              : 'text-slate-100'
          }`}
        >
          {title}
        </h4>
        <p className='text-[10px] sm:text-xs truncate font-medium text-slate-500 -mt-0.5'>
          {artist}
        </p>
      </div>
    </motion.div>
  );
});
