'use client';

import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { RotateCcw, Home, Trophy, Target, Zap } from 'lucide-react';
import { FloatingElements } from '../../experimental/components/FloatingElements';

interface ExperimentalGameOverScreenProps {
  isVisible: boolean;
  score: number;
  maxCombo: number;
  accuracy: number;
  onRestart: () => void;
  onQuit: () => void;
  artworkUrl?: string | null;
}

export function ExperimentalGameOverScreen({
  isVisible,
  score,
  maxCombo,
  accuracy,
  onRestart,
  onQuit,
  artworkUrl,
}: ExperimentalGameOverScreenProps) {
  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className='fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6'
      >
        {/* Backdrop with Pulsing Effect */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{
            opacity: [0.7, 0.9, 0.7],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className='absolute inset-0 bg-black/80 backdrop-blur-md'
        />

        {/* Background with Artwork */}
        {artworkUrl && (
          <div className='absolute inset-0'>
            <Image
              src={artworkUrl}
              alt='Background'
              fill
              className='object-cover blur-2xl opacity-30'
            />
          </div>
        )}

        {/* Floating Elements */}
        <FloatingElements />

        {/* Modal Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 30, rotateX: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 30 }}
          transition={{ type: 'spring', stiffness: 150, damping: 20 }}
          className='relative z-10 w-full max-w-2xl'
        >
          <div className='bg-slate-900/90 backdrop-blur-2xl rounded-2xl p-6 md:p-8 border-2 border-red-500/40 shadow-2xl relative overflow-hidden'>
            {/* Animated Background Glow */}
            <motion.div
              animate={{
                opacity: [0.2, 0.4, 0.2],
                scale: [1, 1.05, 1],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className='absolute inset-0 bg-gradient-to-r from-red-500/10 via-orange-500/10 to-red-500/10'
            />
            {/* Shimmer Effect */}
            <motion.div
              animate={{
                x: ['-100%', '100%'],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: 'linear',
              }}
              className='absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent'
            />
            {/* Game Over Title with Pulsing Effect */}
            <div className='text-center mb-6 relative z-10'>
              <motion.h2
                initial={{ scale: 0.3, opacity: 0, rotate: -20, y: -30 }}
                animate={{
                  scale: [1, 1.08, 1],
                  opacity: 1,
                  rotate: 0,
                  y: 0,
                  textShadow: [
                    '0 0 30px rgba(239, 68, 68, 0.6), 0 0 60px rgba(239, 68, 68, 0.3)',
                    '0 0 50px rgba(239, 68, 68, 0.9), 0 0 100px rgba(239, 68, 68, 0.5)',
                    '0 0 30px rgba(239, 68, 68, 0.6), 0 0 60px rgba(239, 68, 68, 0.3)',
                  ],
                }}
                transition={{
                  scale: { duration: 1.5, repeat: Infinity, ease: 'easeInOut' },
                  textShadow: { duration: 1.5, repeat: Infinity, ease: 'easeInOut' },
                  initial: { delay: 0.2, type: 'spring', stiffness: 200 },
                }}
                className='text-4xl md:text-5xl font-bold text-red-400 mb-2 drop-shadow-lg'
              >
                GAME OVER
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{
                  opacity: [0.7, 1, 0.7],
                  y: 0,
                }}
                transition={{
                  opacity: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
                  initial: { delay: 0.4 },
                }}
                className='text-slate-300 text-base md:text-lg'
              >
                Your health reached zero!
              </motion.p>
            </div>

            {/* Stats Grid with Enhanced Animations */}
            <div className='grid grid-cols-3 gap-3 md:gap-4 mb-6 relative z-10'>
              <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.7, rotateY: -90 }}
                animate={{ opacity: 1, y: 0, scale: 1, rotateY: 0 }}
                transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
                whileHover={{ scale: 1.08, y: -8, rotateY: 5 }}
                className='bg-slate-900/80 backdrop-blur-xl rounded-xl p-4 border-2 border-purple-500/40 shadow-xl text-center relative overflow-hidden group'
              >
                <motion.div
                  animate={{
                    opacity: [0.3, 0.7, 0.3],
                    rotate: [0, 5, -5, 0],
                  }}
                  transition={{
                    opacity: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
                    rotate: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
                  }}
                  className='absolute inset-0 bg-gradient-to-r from-purple-500/20 via-pink-500/20 to-purple-500/20'
                />
                {/* Shimmer Effect */}
                <motion.div
                  animate={{
                    x: ['-100%', '100%'],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                  className='absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent'
                />
                <div className='relative z-10'>
                  <motion.div
                    animate={{
                      rotate: [0, 15, -15, 0],
                      scale: [1, 1.15, 1],
                      y: [0, -5, 0],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  >
                    <Trophy className='w-6 h-6 md:w-8 md:h-8 text-purple-400 mx-auto mb-2 drop-shadow-lg' />
                  </motion.div>
                  <div className='text-purple-300 text-xs md:text-sm font-semibold mb-1'>
                    SCORE
                  </div>
                  <motion.div
                    key={score}
                    initial={{ scale: 1.5, opacity: 0, y: -20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    className='text-white font-bold text-xl md:text-2xl drop-shadow-lg'
                  >
                    {score.toLocaleString()}
                  </motion.div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.7, rotateY: -90 }}
                animate={{ opacity: 1, y: 0, scale: 1, rotateY: 0 }}
                transition={{ delay: 0.4, type: 'spring', stiffness: 200 }}
                whileHover={{ scale: 1.08, y: -8, rotateY: 5 }}
                className='bg-slate-900/80 backdrop-blur-xl rounded-xl p-4 border-2 border-orange-500/40 shadow-xl text-center relative overflow-hidden group'
              >
                <motion.div
                  animate={{
                    opacity: [0.3, 0.7, 0.3],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className='absolute inset-0 bg-gradient-to-r from-orange-500/20 via-yellow-500/20 to-orange-500/20'
                />
                {/* Shimmer Effect */}
                <motion.div
                  animate={{
                    x: ['-100%', '100%'],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                  className='absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent'
                />
                <div className='relative z-10'>
                  <motion.div
                    animate={{
                      rotate: [0, -20, 20, 0],
                      scale: [1, 1.2, 1],
                      y: [0, -5, 0],
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  >
                    <Zap className='w-6 h-6 md:w-8 md:h-8 text-orange-400 mx-auto mb-2 drop-shadow-lg' />
                  </motion.div>
                  <div className='text-orange-300 text-xs md:text-sm font-semibold mb-1'>
                    COMBO
                  </div>
                  <motion.div
                    key={maxCombo}
                    initial={{ scale: 1.5, opacity: 0, y: -20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    className='text-white font-bold text-xl md:text-2xl drop-shadow-lg'
                  >
                    {maxCombo}x
                  </motion.div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.7, rotateY: -90 }}
                animate={{ opacity: 1, y: 0, scale: 1, rotateY: 0 }}
                transition={{ delay: 0.5, type: 'spring', stiffness: 200 }}
                whileHover={{ scale: 1.08, y: -8, rotateY: 5 }}
                className='bg-slate-900/80 backdrop-blur-xl rounded-xl p-4 border-2 border-green-500/40 shadow-xl text-center relative overflow-hidden group'
              >
                <motion.div
                  animate={{
                    opacity: [0.3, 0.7, 0.3],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className='absolute inset-0 bg-gradient-to-r from-green-500/20 via-emerald-500/20 to-green-500/20'
                />
                {/* Shimmer Effect */}
                <motion.div
                  animate={{
                    x: ['-100%', '100%'],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                  className='absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent'
                />
                <div className='relative z-10'>
                  <motion.div
                    animate={{
                      scale: [1, 1.15, 1],
                      rotate: [0, 10, -10, 0],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  >
                    <Target className='w-6 h-6 md:w-8 md:h-8 text-green-400 mx-auto mb-2 drop-shadow-lg' />
                  </motion.div>
                  <div className='text-green-300 text-xs md:text-sm font-semibold mb-1'>
                    ACCURACY
                  </div>
                  <motion.div
                    key={Math.floor(accuracy)}
                    initial={{ scale: 1.5, opacity: 0, y: -20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    className='text-white font-bold text-xl md:text-2xl drop-shadow-lg'
                  >
                    {accuracy.toFixed(1)}%
                  </motion.div>
                </div>
              </motion.div>
            </div>

            {/* Action Buttons with Enhanced Animations */}
            <div className='flex gap-3 md:gap-4'>
              <motion.button
                initial={{ opacity: 0, x: -30, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{ delay: 0.6, type: 'spring', stiffness: 200 }}
                whileHover={{ scale: 1.08, y: -3 }}
                whileTap={{ scale: 0.92 }}
                onClick={onRestart}
                className='relative flex-1 flex items-center justify-center gap-2 px-6 py-3 md:py-4 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white rounded-xl font-semibold shadow-xl hover:shadow-green-500/50 transition-all overflow-hidden group'
              >
                <motion.div
                  animate={{
                    x: ['-100%', '100%'],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                  className='absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent'
                />
                <motion.div
                  animate={{
                    rotate: [0, 360],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                  className='relative z-10 flex items-center gap-2'
                >
                  <RotateCcw className='w-5 h-5' />
                  <span>Try Again</span>
                </motion.div>
              </motion.button>

              <motion.button
                initial={{ opacity: 0, x: 30, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{ delay: 0.7, type: 'spring', stiffness: 200 }}
                whileHover={{ scale: 1.08, y: -3 }}
                whileTap={{ scale: 0.92 }}
                onClick={onQuit}
                className='flex-1 flex items-center justify-center gap-2 px-6 py-3 md:py-4 bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800 text-white rounded-xl font-semibold shadow-xl transition-all'
              >
                <Home className='w-5 h-5' />
                <span>Home</span>
              </motion.button>
            </div>

            {/* Message with Animation */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{
                opacity: [0.6, 1, 0.6],
                y: 0,
              }}
              transition={{
                opacity: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
                initial: { delay: 0.8 },
              }}
              className='mt-4 text-center text-sm text-slate-400 relative z-10'
            >
              Keep practicing to improve your skills!
            </motion.p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
