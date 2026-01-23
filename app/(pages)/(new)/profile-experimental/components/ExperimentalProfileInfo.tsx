'use client';

import { useUserStats } from '@/hooks/use-user-stats';
import { getLevelProgress } from '@/lib/utils/level-utils';
import { useIntl } from '@/providers/IntlProvider';
import { useSession } from 'next-auth/react';
import { motion } from 'framer-motion';

export function ExperimentalProfileInfo() {
  const { t } = useIntl();
  const { data: session } = useSession();
  const { stats } = useUserStats();

  if (!session?.user) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className='bg-slate-900/95 backdrop-blur-2xl rounded-2xl p-3 border-2 border-white/10 shadow-2xl relative overflow-hidden'
      >
        <p className='text-slate-400 text-center text-sm'>
          {t('profile.signInToView', 'profile')}
        </p>
      </motion.div>
    );
  }

  const levelInfo = stats
    ? getLevelProgress(stats.totalScore || 0)
    : { level: 1, percentage: 0, nextLevelExp: 1000, currentExp: 0 };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className='bg-slate-900/95 backdrop-blur-2xl rounded-2xl p-3 border-2 border-white/10 shadow-2xl relative overflow-hidden group'
    >
      {/* Animated Background Glow */}
      <motion.div
        animate={{
          opacity: [0.1, 0.3, 0.1],
          scale: [1, 1.02, 1],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className='absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-pink-500/10'
      />

      {/* Shimmer Effect */}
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

      <div className='relative z-10 space-y-3'>
        {/* Avatar and Name */}
        <div className='flex items-center space-x-4'>
          <motion.div
            whileHover={{ scale: 1.05, rotate: 5 }}
            className='relative'
          >
            <div className='w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center text-white font-black text-2xl md:text-3xl shadow-lg shadow-indigo-500/20 transform rotate-3'>
              <span className='-rotate-3'>
                {session.user.name?.charAt(0) || 'U'}
              </span>
            </div>
            <motion.div
              animate={{
                scale: [1, 1.1, 1],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className='absolute -bottom-1.5 -right-1.5 bg-gradient-to-r from-yellow-400 to-orange-500 text-black font-black text-[10px] px-1.5 py-0.5 rounded-lg border-2 border-slate-900 shadow-xl'
            >
              LVL {levelInfo.level}
            </motion.div>
          </motion.div>
          <div className='flex-1 min-w-0'>
            <h3 className='text-lg md:text-xl font-black tracking-tight text-white truncate'>
              {session.user.name}
            </h3>
            <p className='text-slate-400 font-medium text-xs md:text-sm truncate'>
              {session.user.email}
            </p>
          </div>
        </div>

        {/* Level Progress */}
        <div className='space-y-1.5'>
          <div className='flex justify-between text-xs font-bold uppercase tracking-wider text-slate-400'>
            <span>
              {t('profile.level', 'profile')} {levelInfo.level}
            </span>
            <span>
              {levelInfo.currentExp.toLocaleString()} /{' '}
              {levelInfo.nextLevelExp.toLocaleString()}{' '}
              {t('profile.exp', 'profile')}
            </span>
          </div>
          <div className='h-4 bg-slate-800/50 rounded-full overflow-hidden border border-slate-700/50 p-0.5'>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${levelInfo.percentage}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className='h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full relative overflow-hidden'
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
                className='absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent'
              />
            </motion.div>
          </div>
          <p className='text-[10px] text-slate-500 font-bold text-right uppercase tracking-widest'>
            {Math.floor(levelInfo.nextLevelExp - levelInfo.currentExp).toLocaleString()}{' '}
            {t('profile.exp', 'profile')} {t('profile.nextLevel', 'profile')}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
