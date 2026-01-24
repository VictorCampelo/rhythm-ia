'use client';

import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import { ChevronRight, Trophy } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ExperimentalAchievementsSectionProps {
  unlockedCount: number;
  totalCount: number;
  unlockedTrophiesCount: number;
  loading: boolean;
  variant?: 'default' | 'compact';
}

export function ExperimentalAchievementsSection({
  unlockedCount,
  totalCount,
  unlockedTrophiesCount,
  loading,
  variant = 'default',
}: ExperimentalAchievementsSectionProps) {
  const { t } = useIntl();
  const router = useRouter();
  const isCompact = variant === 'compact';
  const completionPercent = totalCount
    ? Math.round((unlockedCount / totalCount) * 100)
    : 0;
  const remaining = Math.max(totalCount - unlockedCount, 0);
  const collectionLabel = t('profile.collection', 'profile') ?? 'Coleção';
  const trophiesLabel = t('profile.trophies', 'profile') ?? 'Troféus';
  const remainingLabel = t('profile.remaining', 'profile') ?? 'Restantes';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className={`bg-gradient-to-br from-amber-400/35 via-yellow-500/30 to-orange-800/40 backdrop-blur-xl ${
        isCompact ? 'rounded-lg p-2' : 'rounded-xl p-3'
      } border-2 border-yellow-400/50 shadow-xl relative overflow-hidden group flex flex-col w-full lg:h-full`}
    >
      {/* Animated Background */}
      <motion.div
        animate={{
          opacity: [0.15, 0.3, 0.15],
          scale: [1, 1.02, 1],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className='absolute inset-0 bg-gradient-to-br from-yellow-400/20 via-amber-400/20 to-orange-400/20'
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

      <div className='relative z-10 flex flex-col h-full min-h-0'>
        {/* Header */}
        <div className='flex items-center justify-between mb-2 flex-shrink-0'>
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
              <Trophy className='w-4 h-4 text-yellow-400' />
            </motion.div>
            <h2
              className={`${isCompact ? 'text-xs' : 'text-sm'} font-bold text-white`}
            >
              {t('profile.achievements', 'profile')}
            </h2>
          </div>
          <motion.button
            whileHover={{ scale: 1.05, x: 5 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => router.push('/achievements')}
            className={`${
              isCompact ? 'text-[8px]' : 'text-[9px]'
            } font-black uppercase tracking-widest text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-0.5 group`}
          >
            {t('profile.viewAll', 'profile')}
            <ChevronRight className='w-2.5 h-2.5 group-hover:translate-x-1 transition-transform' />
          </motion.button>
        </div>

        {/* Stats Display */}
        <div
          className={`bg-black/20 rounded-xl border border-white/5 w-full flex flex-col gap-3 ${
            isCompact ? 'p-2' : 'p-3'
          }`}
        >
          <div className='space-y-1'>
            <p
              className={`${isCompact ? 'text-[8px]' : 'text-[9px]'} font-black uppercase tracking-widest text-slate-400`}
            >
              {collectionLabel}
            </p>
            <div className='flex items-center justify-between text-xs font-semibold text-white'>
              <span>
                {loading ? '...' : `${unlockedCount} / ${totalCount}`}
              </span>
              <span>{loading ? '--' : `${completionPercent}%`}</span>
            </div>
            <div className='h-2 bg-white/10 rounded-full overflow-hidden'>
              <motion.div
                key={completionPercent}
                initial={{ width: 0 }}
                animate={{ width: loading ? 0 : `${completionPercent}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className='h-full bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400'
              />
            </div>
          </div>

          <div className='flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className='flex-1 flex items-center gap-3 bg-white/5 rounded-lg border border-white/10 px-3 py-2'
            >
              <motion.div
                animate={{
                  rotate: [0, 10, -10, 0],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <Trophy className='w-5 h-5 text-yellow-400' />
              </motion.div>
              <div>
                <p className='text-[10px] font-black uppercase tracking-widest text-slate-300 mb-0.5'>
                  {trophiesLabel}
                </p>
                <p className='text-lg font-black text-white'>
                  {loading ? '...' : unlockedTrophiesCount}
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 }}
              className='flex-1 flex items-center gap-3 bg-white/5 rounded-lg border border-white/10 px-3 py-2'
            >
              <div className='w-5 h-5 rounded-md bg-white/20 flex items-center justify-center text-[10px] font-black text-white'>
                {remaining > 99 ? '99+' : remaining}
              </div>
              <div>
                <p className='text-[10px] font-black uppercase tracking-widest text-slate-300 mb-0.5'>
                  {remainingLabel}
                </p>
                <p className='text-lg font-black text-white'>
                  {loading ? '--' : remaining}
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
