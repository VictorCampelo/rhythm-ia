'use client';

import { motion } from 'framer-motion';
import { Trophy } from 'lucide-react';

export interface ExperimentalAchievementsHeroProps {
  title: string;
  subtitle: string;
  progress: number;
  unlockedCount: number;
  totalCount: number;
  totalPoints: number;
  trophyCount: number;
  loading: boolean;
}

export function ExperimentalAchievementsHero({
  title,
  subtitle,
  progress,
  unlockedCount,
  totalCount,
  totalPoints,
  trophyCount,
  loading,
}: ExperimentalAchievementsHeroProps) {
  const safeProgress = Math.min(Math.max(progress, 0), 100);
  const progressLabel = loading ? '...' : `${Math.round(safeProgress)}%`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className='rounded-2xl border border-yellow-500/20 bg-gradient-to-br from-yellow-500/10 via-amber-500/5 to-slate-900/40 p-5 shadow-2xl shadow-yellow-500/10'
    >
      <div className='flex items-start justify-between gap-4'>
        <div>
          <p className='text-xs font-bold tracking-widest text-yellow-300/80 uppercase'>
            {title}
          </p>
          <h2 className='text-3xl font-black text-white mt-1'>
            {loading ? '...' : `${unlockedCount}/${totalCount}`}
          </h2>
          <p className='text-sm text-slate-300 mt-1'>{subtitle}</p>
        </div>
        <div className='flex flex-col items-end gap-1'>
          <div className='flex items-center gap-2 text-yellow-300 font-semibold text-sm'>
            <Trophy className='w-5 h-5 text-yellow-400' />
            {loading ? '...' : trophyCount}
          </div>
          <span className='text-xs uppercase tracking-widest text-slate-400'>
            Troféus Premium
          </span>
          <span className='text-lg font-bold text-white'>{progressLabel}</span>
        </div>
      </div>
      <div className='mt-4'>
        <div className='h-2 rounded-full bg-white/10'>
          <div
            className='h-full rounded-full bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-500 transition-all duration-500'
            style={{ width: loading ? '0%' : `${safeProgress}%` }}
          />
        </div>
      </div>
      <div className='mt-4 grid grid-cols-3 gap-3 text-left'>
        <Stat
          label='Coleção'
          value={loading ? '...' : `${unlockedCount}/${totalCount}`}
        />
        <Stat
          label='Pontuação'
          value={loading ? '...' : totalPoints.toLocaleString()}
        />
        <Stat label='Troféus' value={loading ? '...' : trophyCount} />
      </div>
    </motion.div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className='rounded-xl border border-white/5 bg-white/5 px-3 py-2'>
      <p className='text-[10px] uppercase tracking-widest text-slate-400 font-black'>
        {label}
      </p>
      <p className='text-lg font-extrabold text-white'>{value}</p>
    </div>
  );
}
