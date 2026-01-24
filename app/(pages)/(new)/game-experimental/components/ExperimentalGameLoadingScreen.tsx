'use client';

import { Headphones, Music } from 'lucide-react';
import { useEffect } from 'react';
import { preloadBackgroundImage } from '@/(pages)/game/utils/draw-utils/draw-background';
import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { FloatingElements } from '../../experimental/components/FloatingElements';

interface ExperimentalGameLoadingScreenProps {
  analysis: string;
  progress: number;
  artworkUrl?: string | null;
}

export function ExperimentalGameLoadingScreen({
  analysis,
  progress,
  artworkUrl,
}: ExperimentalGameLoadingScreenProps) {
  const { t } = useIntl();

  useEffect(() => {
    if (artworkUrl) {
      const loadImage = async () => {
        try {
          const timeoutPromise = new Promise((_, reject) => {
            setTimeout(() => {
              reject(new Error('Image loading timed out after 10s'));
            }, 10000);
          });

          await Promise.race([
            preloadBackgroundImage(artworkUrl),
            timeoutPromise,
          ]);
        } catch (error) {
          console.error('Error preloading image:', error);
        }
      };

      loadImage();
    }
  }, [artworkUrl]);

  return (
    <div className='relative h-screen w-screen overflow-hidden'>
      {/* Background with Artwork */}
      {artworkUrl && (
        <div className='absolute inset-0'>
          <Image
            src={artworkUrl}
            alt='Background'
            fill
            className='object-cover blur-md scale-110'
            priority
          />
          <div className='absolute inset-0 bg-gradient-to-br from-slate-900/50 via-slate-900/40 to-slate-900/50' />
        </div>
      )}

      {/* Floating Elements */}
      <FloatingElements />

      {/* Additional Animated Particles */}
      {typeof window !== 'undefined' && (
        <div className='absolute inset-0 pointer-events-none'>
          {[...Array(15)].map((_, i) => (
            <motion.div
              key={i}
              initial={{
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
                scale: 0,
                opacity: 0,
              }}
              animate={{
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
                scale: [0, 1, 0],
                opacity: [0, 0.6, 0],
              }}
              transition={{
                duration: 3 + Math.random() * 2,
                repeat: Infinity,
                delay: Math.random() * 2,
                ease: 'easeInOut',
              }}
              className='absolute w-2 h-2 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 blur-sm'
            />
          ))}
        </div>
      )}

      {/* Main Content */}
      <div className='relative z-10 h-full flex items-center justify-center p-4 md:p-6'>
        <div className='w-full max-w-2xl'>
          {/* Animated Visualizer with Glow Effects */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 100 }}
            className='flex items-end justify-center gap-2 md:gap-3 h-40 mb-10'
          >
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => (
              <motion.div
                key={i}
                initial={{ height: 20, opacity: 0.5 }}
                animate={{
                  height: [20, 70 + (i % 5) * 35, 20],
                  opacity: [0.4, 1, 0.4],
                }}
                transition={{
                  duration: 0.7 + (i % 4) * 0.15,
                  repeat: Infinity,
                  delay: i * 0.06,
                  ease: 'easeInOut',
                }}
                className='relative w-3 md:w-4 rounded-full'
              >
                <div className='absolute inset-0 bg-gradient-to-t from-purple-600 via-pink-500 to-blue-400 rounded-full shadow-lg' />
                <motion.div
                  animate={{
                    boxShadow: [
                      '0 0 10px rgba(168, 85, 247, 0.5), 0 0 20px rgba(168, 85, 247, 0.3)',
                      '0 0 25px rgba(236, 72, 153, 0.8), 0 0 40px rgba(236, 72, 153, 0.5)',
                      '0 0 10px rgba(168, 85, 247, 0.5), 0 0 20px rgba(168, 85, 247, 0.3)',
                    ],
                  }}
                  transition={{
                    duration: 1.2,
                    repeat: Infinity,
                    delay: i * 0.08,
                  }}
                  className='absolute inset-0 bg-gradient-to-t from-purple-400 via-pink-400 to-blue-400 rounded-full'
                />
                {/* Top Glow */}
                <motion.div
                  animate={{
                    opacity: [0.3, 0.8, 0.3],
                    scale: [1, 1.2, 1],
                  }}
                  transition={{
                    duration: 1,
                    repeat: Infinity,
                    delay: i * 0.1,
                    ease: 'easeInOut',
                  }}
                  className='absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-white blur-sm'
                />
              </motion.div>
            ))}
          </motion.div>

          {/* Analysis Text with Animated Icons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className='text-center mb-8'
          >
            <div className='flex items-center justify-center gap-4 mb-4'>
              <motion.div
                animate={{
                  rotate: [0, 10, -10, 0],
                  scale: [1, 1.1, 1],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <Headphones className='w-6 h-6 md:w-8 md:h-8 text-pink-400 drop-shadow-lg' />
              </motion.div>
              <motion.h2
                animate={{
                  backgroundPosition: ['0%', '100%', '0%'],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                className='text-2xl md:text-3xl font-bold bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 bg-clip-text text-transparent bg-[length:200%_auto]'
              >
                {analysis ||
                  t('gameLoadingScreen.analyzingMusic', 'rhythmGame')}
              </motion.h2>
              <motion.div
                animate={{
                  rotate: 360,
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: 'linear',
                }}
              >
                <Music className='w-6 h-6 md:w-8 md:h-8 text-purple-400 drop-shadow-lg' />
              </motion.div>
            </div>
            <motion.p
              animate={{
                opacity: [0.6, 1, 0.6],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className='text-base md:text-lg text-slate-300'
            >
              {t('gameLoadingScreen.preparingStage', 'rhythmGame')}
            </motion.p>
          </motion.div>

          {/* Progress Bar with Enhanced Animations */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 100 }}
            className='bg-slate-900/80 backdrop-blur-2xl rounded-xl p-6 md:p-8 border-2 border-purple-500/40 shadow-2xl relative overflow-hidden'
          >
            {/* Animated Background Glow */}
            <motion.div
              animate={{
                opacity: [0.3, 0.6, 0.3],
                scale: [1, 1.05, 1],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className='absolute inset-0 bg-gradient-to-r from-purple-500/20 via-pink-500/20 to-blue-500/20 rounded-xl'
            />

            <div className='relative z-10 mb-4'>
              <div className='flex items-center justify-between text-sm md:text-base text-slate-300 mb-3'>
                <motion.span
                  animate={{
                    scale: [1, 1.1, 1],
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className='flex items-center gap-2 font-semibold'
                >
                  <motion.div
                    animate={{
                      scale: [1, 1.3, 1],
                      opacity: [0.7, 1, 0.7],
                    }}
                    transition={{
                      duration: 1,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className='w-3 h-3 rounded-full bg-purple-400 shadow-lg shadow-purple-400/50'
                  />
                  <motion.span
                    key={progress}
                    initial={{ scale: 1.2, opacity: 0.5 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className='text-purple-300 font-bold'
                  >
                    {progress}%
                  </motion.span>
                </motion.span>
                <motion.span
                  animate={{
                    opacity: [0.7, 1, 0.7],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className='font-medium'
                >
                  {progress < 50
                    ? t('gameLoadingScreen.processingAudio', 'rhythmGame')
                    : t('gameLoadingScreen.almostReady', 'rhythmGame')}
                </motion.span>
              </div>
              <div className='relative h-4 bg-slate-700/50 rounded-full overflow-hidden shadow-inner'>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className='h-full bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 rounded-full shadow-lg relative overflow-hidden'
                >
                  {/* Shimmer Effect */}
                  <motion.div
                    animate={{
                      x: ['-100%', '100%'],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                    className='absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent'
                  />
                  {/* Glow Effect */}
                  <motion.div
                    animate={{
                      opacity: [0.5, 1, 0.5],
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className='absolute inset-0 bg-gradient-to-r from-purple-400/50 via-pink-400/50 to-blue-400/50 blur-sm'
                  />
                </motion.div>
              </div>
            </div>

            {/* Progress Stages with Pulse */}
            <div className='flex justify-center gap-3'>
              {[0, 1, 2, 3].map(stage => (
                <motion.div
                  key={stage}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{
                    scale: progress > stage * 25 ? 1.3 : 0.8,
                    opacity: progress > stage * 25 ? 1 : 0.4,
                  }}
                  transition={{
                    type: 'spring',
                    stiffness: 200,
                    damping: 15,
                  }}
                  className='relative'
                >
                  <div
                    className={`w-3 h-3 rounded-full ${
                      progress > stage * 25
                        ? 'bg-gradient-to-r from-purple-400 to-pink-400'
                        : 'bg-slate-600'
                    }`}
                  />
                  {progress > stage * 25 && (
                    <motion.div
                      animate={{
                        scale: [1, 1.8, 1],
                        opacity: [0.8, 0, 0.8],
                      }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: 'easeOut',
                      }}
                      className='absolute inset-0 rounded-full bg-gradient-to-r from-purple-400 to-pink-400'
                    />
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
