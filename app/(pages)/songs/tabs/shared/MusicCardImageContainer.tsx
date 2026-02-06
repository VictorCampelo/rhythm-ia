'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Music, PlayIcon } from 'lucide-react';
import Image from 'next/image';
import { memo, useMemo } from 'react';

interface Particle {
  id: number;
  x: number;
  y: number;
  delay: number;
}

interface MusicCardImageContainerProps {
  imageUrl: string | null | undefined;
  title: string;
  isHovered: boolean;
  shouldReduceMotion?: boolean;
  imageError?: boolean;
  onImageError?: () => void;
  imagePriority?: boolean;
  imageContainerClassName?: string;
  overlayCenter?: React.ReactNode;
  particles: Particle[];
}

const ANIMATION_DURATION = {
  fast: 0.2,
  normal: 0.3,
  slow: 0.6,
  particle: 2.5,
} as const;

const COLORS = {
  hoveredBorder: 'rgba(99, 102, 241, 0.6)',
  defaultBorder: 'rgba(71, 85, 105, 0.5)',
  hoveredShadow:
    '0 0 40px rgba(99, 102, 241, 0.4), 0 0 80px rgba(168, 85, 247, 0.2)',
  defaultShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
} as const;

const ParticleComponent = memo(function ParticleComponent({
  delay,
  x,
  y,
}: Omit<Particle, 'id'>) {
  const animationConfig = useMemo(
    () => ({
      initial: { opacity: 0, scale: 0, x: '50%', y: '50%' },
      animate: {
        opacity: [0, 1, 0.8, 0],
        scale: [0, 1.5, 2.2, 0.8],
        x: ['50%', `${x * 0.5}%`, `${x * 1.2}%`],
        y: ['50%', `${y * 0.5}%`, `${y * 1.2}%`],
        filter: ['blur(0px)', 'blur(0px)', 'blur(2px)'],
      },
      transition: {
        duration: ANIMATION_DURATION.particle,
        delay,
        repeat: Infinity,
        repeatDelay: 0,
        ease: [0.25, 0.46, 0.45, 0.94] as const,
      },
    }),
    [delay, x, y]
  );

  return (
    <motion.div
      className='absolute w-2 h-2 rounded-full bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 shadow-xl shadow-indigo-500/60'
      {...animationConfig}
    />
  );
});

const ParticlesOverlay = memo(function ParticlesOverlay({
  particles,
}: {
  particles: Particle[];
}) {
  return (
    <div className='absolute inset-0 overflow-hidden rounded-full pointer-events-none'>
      {particles.map(particle => (
        <ParticleComponent
          key={particle.id}
          delay={particle.delay}
          x={particle.x}
          y={particle.y}
        />
      ))}
    </div>
  );
});

const InnerGlow = memo(function InnerGlow({
  isHovered,
}: {
  isHovered: boolean;
}) {
  return (
    <motion.div
      className='absolute inset-0 rounded-full pointer-events-none'
      style={{
        background:
          'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.1) 0%, transparent 50%)',
      }}
      animate={{ opacity: isHovered ? 1 : 0.5 }}
      transition={{ duration: ANIMATION_DURATION.normal }}
    />
  );
});

const PlaceholderContent = memo(function PlaceholderContent({
  isHovered,
  shouldReduceMotion,
}: {
  isHovered: boolean;
  shouldReduceMotion: boolean;
}) {
  return (
    <motion.div
      className='w-full h-full rounded-full border-2 sm:border-4 border-slate-600/50 bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900 flex items-center justify-center'
      animate={{
        borderColor: isHovered ? COLORS.hoveredBorder : COLORS.defaultBorder,
      }}
      transition={{ duration: ANIMATION_DURATION.normal }}
    >
      <motion.div
        animate={
          !shouldReduceMotion && isHovered
            ? { scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }
            : {}
        }
        transition={{
          duration: ANIMATION_DURATION.slow,
          repeat: Infinity,
          repeatDelay: 1,
        }}
      >
        <Music className='w-8 h-8 sm:w-12 sm:h-12 text-slate-400' />
      </motion.div>
    </motion.div>
  );
});

const ImageContent = memo(function ImageContent({
  imageUrl,
  title,
  isHovered,
  shouldReduceMotion,
  imagePriority,
  onImageError,
}: {
  imageUrl: string;
  title: string;
  isHovered: boolean;
  shouldReduceMotion: boolean;
  imagePriority: boolean;
  onImageError?: () => void;
}) {
  const imageStyle = useMemo(
    () => ({
      borderColor: isHovered ? COLORS.hoveredBorder : undefined,
      transform: isHovered ? 'scale(1.08)' : 'scale(1)',
    }),
    [isHovered]
  );

  return (
    <>
      <Image
        src={imageUrl}
        alt={title}
        fill
        priority={imagePriority}
        loading={imagePriority ? 'eager' : 'lazy'}
        className='object-cover rounded-full border-2 sm:border-4 border-slate-600/50 transition-all duration-500'
        style={imageStyle}
        onError={onImageError}
      />

      <AnimatePresence>
        {isHovered && !shouldReduceMotion && (
          <motion.div
            className='absolute inset-0 rounded-full pointer-events-none'
            initial={{ opacity: 0, x: '-100%' }}
            animate={{ opacity: 0.3, x: '200%' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: 'easeInOut' }}
            style={{
              background:
                'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)',
              transform: 'skewX(-20deg)',
            }}
          />
        )}
      </AnimatePresence>
    </>
  );
});

const GradientOverlay = memo(function GradientOverlay({
  isHovered,
}: {
  isHovered: boolean;
}) {
  return (
    <motion.div
      className='absolute inset-0 rounded-full bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none'
      animate={{ opacity: isHovered ? 1 : 0.3 }}
      transition={{ duration: ANIMATION_DURATION.normal }}
    />
  );
});

const CenterOverlay = memo(function CenterOverlay({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <motion.div
      className='absolute inset-0 flex items-center justify-center rounded-full bg-black/60 backdrop-blur-sm z-20'
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {children}
    </motion.div>
  );
});

const PlayIndicator = memo(function PlayIndicator() {
  return (
    <motion.div
      className='absolute inset-0 flex items-center justify-center rounded-full pointer-events-none'
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.5 }}
      transition={{ duration: ANIMATION_DURATION.fast }}
    >
      <motion.div
        className='w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30'
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        <PlayIcon className='w-6 h-6 sm:w-8 sm:h-8 text-white' />
      </motion.div>
    </motion.div>
  );
});

export const MusicCardImageContainer = memo(function MusicCardImageContainer({
  imageUrl,
  title,
  isHovered,
  shouldReduceMotion = false,
  imageError = false,
  onImageError,
  imagePriority = false,
  imageContainerClassName,
  overlayCenter,
  particles,
}: MusicCardImageContainerProps) {
  const showPlaceholder = imageError || !imageUrl;

  const containerClassName = useMemo(
    () =>
      `absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-700 to-slate-900 rounded-full shadow-2xl overflow-hidden ${imageContainerClassName ?? ''}`.trim(),
    [imageContainerClassName]
  );

  const containerAnimation = useMemo(
    () => ({
      boxShadow: isHovered ? COLORS.hoveredShadow : COLORS.defaultShadow,
    }),
    [isHovered]
  );

  const showParticles = !shouldReduceMotion && isHovered;
  const showPlayIndicator = isHovered && !overlayCenter && !shouldReduceMotion;

  return (
    <motion.div
      className={containerClassName}
      animate={containerAnimation}
      transition={{ duration: ANIMATION_DURATION.normal }}
    >
      {showParticles && <ParticlesOverlay particles={particles} />}

      <InnerGlow isHovered={isHovered} />

      {showPlaceholder ? (
        <PlaceholderContent
          isHovered={isHovered}
          shouldReduceMotion={shouldReduceMotion}
        />
      ) : (
        <ImageContent
          imageUrl={imageUrl}
          title={title}
          isHovered={isHovered}
          shouldReduceMotion={shouldReduceMotion}
          imagePriority={imagePriority}
          onImageError={onImageError}
        />
      )}

      <GradientOverlay isHovered={isHovered} />

      <AnimatePresence>
        {overlayCenter && <CenterOverlay>{overlayCenter}</CenterOverlay>}
      </AnimatePresence>

      <AnimatePresence>
        {showPlayIndicator && <PlayIndicator />}
      </AnimatePresence>
    </motion.div>
  );
});
