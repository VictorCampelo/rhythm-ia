'use client';

import { useIntl } from '@/providers/IntlProvider';
import { Trophy, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';

interface ExperimentalAchievementsSectionProps {
  unlockedCount: number;
  totalCount: number;
  unlockedTrophiesCount: number;
  loading: boolean;
}

export function ExperimentalAchievementsSection({
  unlockedCount,
  totalCount,
  unlockedTrophiesCount,
  loading,
}: ExperimentalAchievementsSectionProps) {
  const { t } = useIntl();
  const router = useRouter();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className='bg-slate-900/95 backdrop-blur-2xl rounded-xl p-2.5 border-2 border-white/10 shadow-2xl relative overflow-hidden group'
    >
      {/* Animated Background */}
      <motion.div
        animate={{
          opacity: [0.1, 0.3, 0.1],
          scale: [1, 1.01, 1],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className='absolute inset-0 bg-gradient-to-br from-yellow-500/10 via-orange-500/10 to-yellow-500/10'
      />

      {/* Shimmer */}
      <motion.div
        animate={{
          x: ['-100%', '100%'],
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: 'linear',
        }}
        className='absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent'
      />

      <div className='relative z-10'>
        {/* Header */}
        <div className='flex items-center justify-between mb-2'>
          <div className='flex items-center gap-1.5'>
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
              <Trophy className='w-4 h-4 text-yellow-500 drop-shadow-lg' />
            </motion.div>
            <h2 className='text-sm font-bold text-white'>
              {t('profile.achievements', 'profile')}
            </h2>
          </div>
          <motion.button
            whileHover={{ scale: 1.05, x: 5 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => router.push('/achievements')}
            className='text-[9px] font-black uppercase tracking-widest text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-0.5 group'
          >
            {t('profile.viewAll', 'profile')}
            <ChevronRight className='w-2.5 h-2.5 group-hover:translate-x-1 transition-transform' />
          </motion.button>
        </div>

        {/* Stats Display */}
        <div className='bg-black/20 rounded-xl p-3 border border-white/5'>
          <div className='flex items-center justify-center gap-4 md:gap-6 py-1.5'>
            {/* Collection */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
              className='text-center'
            >
              <p className='text-[8px] font-black uppercase tracking-widest text-slate-500 mb-0.5'>
                Coleção
              </p>
              <motion.p
                key={unlockedCount}
                initial={{ scale: 1.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                className='text-xl md:text-2xl font-black text-white'
              >
                {loading ? '...' : `${unlockedCount} / ${totalCount}`}
              </motion.p>
            </motion.div>

            {/* Divider */}
            <div className='w-px h-8 md:h-10 bg-white/10' />

            {/* Trophies */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 }}
              className='text-center'
            >
              <p className='text-[8px] font-black uppercase tracking-widest text-yellow-500 mb-0.5'>
                Troféus
              </p>
              <div className='flex items-center justify-center gap-1.5'>
                <motion.div
                  animate={{
                    rotate: [0, 15, -15, 0],
                    scale: [1, 1.1, 1],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                >
                  <Trophy className='w-4 h-4 md:w-5 md:h-5 text-yellow-500 drop-shadow-[0_0_8px_rgba(234,179,8,0.5)]' />
                </motion.div>
                <motion.span
                  key={unlockedTrophiesCount}
                  initial={{ scale: 1.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                  className='text-xl md:text-2xl font-black text-white'
                >
                  {loading ? '...' : unlockedTrophiesCount}
                </motion.span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
