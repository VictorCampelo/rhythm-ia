'use client';

import { useUserStats } from '@/hooks/use-user-stats';
import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import { Gamepad2, Target, Trophy, Zap } from 'lucide-react';
import { useSession } from 'next-auth/react';

export function ExperimentalUserStats() {
  const { t } = useIntl();
  const { data: session } = useSession();
  const { stats, loading } = useUserStats();

  if (!session?.user) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className='bg-slate-900/95 backdrop-blur-2xl rounded-2xl p-6 border-2 border-white/10 shadow-2xl'
      >
        <p className='text-slate-400 text-center'>
          {t('profile.signInToViewStats', 'profile')}
        </p>
      </motion.div>
    );
  }

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className='bg-slate-900/95 backdrop-blur-2xl rounded-2xl p-6 border-2 border-white/10 shadow-2xl'
      >
        <div className='space-y-4'>
          <div className='grid grid-cols-2 gap-4'>
            {[1, 2, 3, 4].map(i => (
              <div
                key={i}
                className='h-24 bg-slate-800/50 rounded-xl animate-pulse'
              />
            ))}
          </div>
        </div>
      </motion.div>
    );
  }

  if (!stats) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className='bg-slate-900/95 backdrop-blur-2xl rounded-2xl p-6 border-2 border-white/10 shadow-2xl text-center'
      >
        <p className='text-slate-400'>
          {t('profile.playGameForStats', 'profile')}
        </p>
      </motion.div>
    );
  }

  const statCards = [
    {
      icon: Gamepad2,
      value: stats.totalGamesPlayed,
      label: t('profile.gamesPlayed', 'profile'),
      gradient: 'from-cyan-400/35 via-blue-400/25 to-indigo-500/35',
      border: 'border-cyan-400/60',
      textColor: 'text-cyan-200',
      iconColor: 'text-cyan-300',
      shadow: 'shadow-lg',
    },
    {
      icon: Trophy,
      value: stats.bestScore.toLocaleString(),
      label: t('profile.bestScore', 'profile'),
      gradient: 'from-amber-400/35 via-orange-400/25 to-red-400/35',
      border: 'border-amber-400/60',
      textColor: 'text-amber-200',
      iconColor: 'text-amber-300',
      shadow: 'shadow-lg',
    },
    {
      icon: Target,
      value: `${stats.avgAccuracy.toFixed(1)}%`,
      label: t('profile.avgAccuracy', 'profile'),
      gradient: 'from-emerald-400/35 via-teal-400/25 to-cyan-500/35',
      border: 'border-emerald-400/60',
      textColor: 'text-emerald-200',
      iconColor: 'text-emerald-300',
      shadow: 'shadow-lg',
    },
    {
      icon: Zap,
      value: stats.maxCombo,
      label: t('profile.maxCombo', 'profile'),
      gradient: 'from-violet-400/35 via-purple-400/25 to-indigo-500/35',
      border: 'border-violet-400/60',
      textColor: 'text-violet-200',
      iconColor: 'text-violet-300',
      shadow: 'shadow-lg',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className='bg-gradient-to-br from-slate-900/85 via-blue-900/25 to-slate-900/85 backdrop-blur-xl rounded-xl p-2 border-2 border-blue-400/40 shadow-xl relative overflow-hidden flex flex-col w-full lg:h-full'
    >
      {/* Animated Background */}
      <motion.div
        animate={{
          opacity: [0.1, 0.2, 0.1],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className='absolute inset-0 bg-gradient-to-br from-cyan-400/8 via-blue-400/8 to-teal-400/8'
      />

      <div className='relative z-10 flex flex-col min-h-0 lg:flex-1'>
        <h2 className='text-sm font-bold text-white mb-2 flex-shrink-0'>
          {t('profile.statistics', 'profile')}
        </h2>

        <div className='grid grid-cols-2 gap-1.5 flex-1'>
          {statCards.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 + index * 0.1 }}
              whileHover={{ scale: 1.05, y: -5 }}
              className={`bg-gradient-to-br ${stat.gradient} backdrop-blur-xl rounded-lg p-2 border-2 ${stat.border} ${stat.shadow} shadow-xl text-center relative overflow-hidden group`}
            >
              <motion.div
                animate={{
                  opacity: [0.3, 0.6, 0.3],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className='absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent'
              />
              <div className='relative z-10'>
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
                  <stat.icon
                    className={`w-5 h-5 ${stat.iconColor} mx-auto mb-1 drop-shadow-lg`}
                  />
                </motion.div>
                <div
                  className={`text-lg font-black ${stat.textColor} mb-0.5 drop-shadow-lg`}
                >
                  {stat.value}
                </div>
                <div className='text-[8px] font-bold uppercase tracking-widest text-slate-400'>
                  {stat.label}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Additional Stats */}
        {stats.totalGamesPlayed > 0 && (
          <div className='mt-1.5 grid grid-cols-2 gap-1.5'>
            <div className='text-center p-1.5 bg-slate-800/50 rounded-lg border border-slate-700/30'>
              <div className='text-sm font-black text-slate-300'>
                {stats.webGames}
              </div>
              <div className='text-[7px] font-bold uppercase tracking-widest text-slate-500'>
                {t('profile.webGames', 'profile')}
              </div>
            </div>
            <div className='text-center p-1.5 bg-slate-800/50 rounded-lg border border-slate-700/30'>
              <div className='text-sm font-black text-slate-300'>
                {stats.mobileGames}
              </div>
              <div className='text-[7px] font-bold uppercase tracking-widest text-slate-500'>
                {t('profile.mobileGames', 'profile')}
              </div>
            </div>
          </div>
        )}

        {stats.favoriteDevice && (
          <div className='mt-1.5 text-center p-1.5 bg-indigo-500/5 rounded-lg border border-indigo-500/10'>
            <div className='text-[8px] font-bold uppercase tracking-widest text-indigo-400 mb-0.5'>
              {t('profile.favoriteDevice', 'profile')}
            </div>
            <div className='text-[9px] font-black text-slate-300 truncate'>
              {stats.favoriteDevice}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
