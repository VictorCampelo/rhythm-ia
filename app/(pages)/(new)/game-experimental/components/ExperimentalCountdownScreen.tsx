'use client';

import { useIntl } from '@/providers/IntlProvider';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { FloatingElements } from '../../experimental/components/FloatingElements';

interface ExperimentalCountdownScreenProps {
  countdown: number;
  artworkUrl?: string | null;
}

export function ExperimentalCountdownScreen({
  countdown,
  artworkUrl,
}: ExperimentalCountdownScreenProps) {
  const { t } = useIntl();

  return (
    <div
      className='relative h-screen w-screen overflow-hidden pointer-events-none'
      style={{ backgroundColor: 'transparent' }}
    >
      {/* Background with Artwork - Semi-transparent so canvas is visible behind */}
      {artworkUrl && (
        <div className='absolute inset-0'>
          <Image
            src={artworkUrl}
            alt='Background'
            fill
            className='object-cover blur-sm scale-110 opacity-30'
            priority
          />
          <div className='absolute inset-0 bg-gradient-to-br from-slate-900/40 via-slate-900/30 to-slate-900/40' />
        </div>
      )}

      {/* Floating Elements */}
      <FloatingElements />

      {/* Countdown Content */}
      <div className='relative z-10 h-full flex items-center justify-center'>
        <div className='text-center relative'>
          <AnimatePresence mode='wait'>
            <motion.div
              key={countdown}
              initial={{ opacity: 0, scale: 0.5, y: -30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.5, y: 30 }}
              transition={{
                duration: 0.3,
                ease: 'easeOut',
              }}
              className='mb-8 relative'
            >
              <motion.div
                key={`countdown-${countdown}`}
                initial={{ scale: 1.2, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  duration: 0.2,
                  ease: 'easeOut',
                }}
                className='text-8xl md:text-9xl font-bold text-white drop-shadow-2xl relative z-10'
                style={{
                  textShadow:
                    '0 0 40px rgba(168, 85, 247, 0.8), 0 0 80px rgba(236, 72, 153, 0.6)',
                }}
              >
                {countdown > 0 ? countdown : 'GO!'}
              </motion.div>

              {/* Glow Effect Behind Number */}
              <motion.div
                key={`glow-${countdown}`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 0.5, scale: 1.1 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 0.3,
                }}
                className='absolute inset-0 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 blur-3xl'
              />
            </motion.div>
          </AnimatePresence>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, type: 'spring' }}
            className='text-xl md:text-2xl text-slate-300 font-semibold'
          >
            {countdown > 0
              ? t('countdownScreen.getReady', 'rhythmGame')
              : "Let's Play!"}
          </motion.p>

          {/* Simplified Pulse Rings */}
          {countdown > 0 && countdown <= 3 && (
            <>
              {[0, 1].map((ring, i) => (
                <motion.div
                  key={ring}
                  initial={{ scale: 0, opacity: 0.6 }}
                  animate={{ scale: 3, opacity: 0 }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: 'easeOut',
                    delay: i * 0.5,
                  }}
                  className='absolute inset-0 flex items-center justify-center pointer-events-none'
                >
                  <div className='w-32 h-32 rounded-full border-4 border-white/30' />
                </motion.div>
              ))}
            </>
          )}

          {/* Particle Effects - Simplified to avoid performance issues */}
          {countdown > 0 && countdown <= 3 && (
            <div className='absolute inset-0 pointer-events-none'>
              {[...Array(8)].map((_, i) => {
                const angle = (i * 45 * Math.PI) / 180;
                return (
                  <motion.div
                    key={i}
                    initial={{
                      x: '50%',
                      y: '50%',
                      scale: 0,
                      opacity: 0,
                    }}
                    animate={{
                      x: `${50 + Math.cos(angle) * 200}%`,
                      y: `${50 + Math.sin(angle) * 200}%`,
                      scale: [0, 1, 0],
                      opacity: [0, 0.6, 0],
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      delay: i * 0.1,
                      ease: 'easeOut',
                    }}
                    className='absolute w-2 h-2 rounded-full bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400'
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
