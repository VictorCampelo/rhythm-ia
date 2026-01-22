'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { Play, RotateCcw, Home, Music } from 'lucide-react';
import { FloatingElements } from '../../experimental/components/FloatingElements';

interface ExperimentalPauseScreenProps {
  onResume: () => void;
  onRestart: () => void;
  onQuit: () => void;
  artworkUrl?: string | null;
  songTitle?: string;
  songArtist?: string;
}

export function ExperimentalPauseScreen({
  onResume,
  onRestart,
  onQuit,
  artworkUrl,
  songTitle,
  songArtist,
}: ExperimentalPauseScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className='fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6'
    >
      {/* Backdrop with Animation */}
      <motion.div
        animate={{
          opacity: [0.6, 0.8, 0.6],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className='absolute inset-0 bg-black/70 backdrop-blur-md'
        onClick={(e) => e.stopPropagation()}
      />

      {/* Background with Artwork */}
      {artworkUrl && (
        <div className='absolute inset-0'>
          <Image
            src={artworkUrl}
            alt={songTitle || 'Background'}
            fill
            className='object-cover blur-xl opacity-20'
          />
        </div>
      )}

      {/* Floating Elements */}
      <FloatingElements />

      {/* Pause Content */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 150, damping: 20 }}
        className='relative z-20 w-full max-w-md'
        onClick={(e) => e.stopPropagation()}
      >
        <div className='bg-slate-900/90 backdrop-blur-2xl rounded-2xl p-6 md:p-8 border-2 border-blue-500/40 shadow-2xl relative overflow-hidden'>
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
            className='absolute inset-0 bg-gradient-to-r from-blue-500/20 via-cyan-500/20 to-blue-500/20 pointer-events-none'
          />

          {/* Pause Title with Animation */}
          <div className='text-center mb-6 relative z-10'>
            <motion.h2
              animate={{
                textShadow: [
                  '0 0 20px rgba(59, 130, 246, 0.5)',
                  '0 0 40px rgba(59, 130, 246, 0.8)',
                  '0 0 20px rgba(59, 130, 246, 0.5)',
                ],
                scale: [1, 1.05, 1],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className='text-3xl md:text-4xl font-bold text-blue-400 mb-2 drop-shadow-lg'
            >
              PAUSED
            </motion.h2>
            {songTitle && (
              <motion.p
                animate={{
                  opacity: [0.7, 1, 0.7],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className='text-slate-300 text-base md:text-lg'
              >
                {songTitle}
                {songArtist && ` - ${songArtist}`}
              </motion.p>
            )}
          </div>

          {/* Action Buttons with Enhanced Animations */}
          <div className='space-y-3 relative z-20'>
            <motion.button
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, type: 'spring' }}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={onResume}
              className='relative w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white rounded-xl font-semibold shadow-xl hover:shadow-green-500/50 transition-all overflow-hidden group'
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
                className='absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none'
              />
              <motion.div
                animate={{
                  scale: [1, 1.1, 1],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className='relative z-10 flex items-center gap-2'
              >
                <Play className='w-5 h-5' />
                <span>Resume</span>
              </motion.div>
            </motion.button>

            <motion.button
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, type: 'spring' }}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={onRestart}
              className='relative w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white rounded-xl font-semibold shadow-xl hover:shadow-blue-500/50 transition-all overflow-hidden group'
            >
              <motion.div
                animate={{
                  rotate: [0, 360],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                className='absolute inset-0 bg-gradient-to-r from-blue-400/20 to-cyan-400/20 pointer-events-none'
              />
              <div className='relative z-10 flex items-center gap-2'>
                <RotateCcw className='w-5 h-5' />
                <span>Restart</span>
              </div>
            </motion.button>

            <motion.button
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4, type: 'spring' }}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => {
                e.stopPropagation();
                onQuit();
              }}
              className='relative w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800 text-white rounded-xl font-semibold shadow-xl transition-all z-20'
            >
              <Home className='w-5 h-5' />
              <span>Quit to Home</span>
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
