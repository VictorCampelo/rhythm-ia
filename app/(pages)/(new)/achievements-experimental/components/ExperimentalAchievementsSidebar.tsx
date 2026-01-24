'use client';

import { Achievement } from '@/lib/types/collections';
import { motion } from 'framer-motion';
import { RefreshCw, Target, Trophy } from 'lucide-react';

interface ExperimentalAchievementsSidebarProps {
  trophies: Achievement[];
  unlockedIds: Set<string>;
  loading: boolean;
  nextUnlocks: Achievement[];
  onRefresh: () => Promise<void> | void;
  refreshing: boolean;
}

export function ExperimentalAchievementsSidebar({
  trophies,
  unlockedIds,
  loading,
  nextUnlocks,
  onRefresh,
  refreshing,
}: ExperimentalAchievementsSidebarProps) {
  const trophyItems: (Achievement | null)[] = loading
    ? Array(4).fill(null)
    : trophies.slice(0, 6);
  const goalItems: (Achievement | null)[] = loading
    ? Array(3).fill(null)
    : nextUnlocks;

  return (
    <div className='flex h-full flex-col gap-3 p-3'>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className='rounded-2xl border border-yellow-500/20 bg-slate-900/70 p-4 shadow-lg'
      >
        <div className='flex items-center justify-between mb-3'>
          <div className='flex items-center gap-2 text-yellow-200 font-semibold text-sm uppercase tracking-widest'>
            <Trophy className='w-4 h-4' /> Trophies
          </div>
          <button
            onClick={onRefresh}
            disabled={refreshing}
            className='flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-bold uppercase tracking-widest text-slate-200 hover:border-yellow-400/40 disabled:opacity-50'
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
            />
            Sync
          </button>
        </div>
        <div className='space-y-2 max-h-[260px] overflow-y-auto pr-1'>
          {trophyItems.map((trophy, index) => {
            const key = trophy?.id ?? index;
            const unlocked = !!trophy && unlockedIds.has(trophy.id);
            return (
              <div
                key={key}
                className={`flex items-center justify-between rounded-xl border px-3 py-2 text-sm ${
                  unlocked
                    ? 'border-yellow-400/40 bg-yellow-500/5 text-white'
                    : 'border-white/5 bg-white/5 text-slate-400'
                }`}
              >
                <div className='flex items-center gap-3'>
                  <div className='text-2xl'>
                    {trophy ? (unlocked ? trophy.icon : '🔒') : '...'}
                  </div>
                  <div>
                    <p className='text-xs font-black uppercase tracking-widest'>
                      {trophy ? trophy.name : 'Carregando'}
                    </p>
                    {trophy && (
                      <p className='text-[10px] text-slate-400'>
                        {trophy.rarity}
                      </p>
                    )}
                  </div>
                </div>
                {unlocked && (
                  <span className='text-[10px] font-black uppercase tracking-widest text-yellow-400'>
                    Unlocked
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className='rounded-2xl border border-white/10 bg-slate-900/60 p-4 shadow-lg flex-1'
      >
        <div className='flex items-center gap-2 text-slate-300 font-semibold text-sm uppercase tracking-widest mb-3'>
          <Target className='w-4 h-4' /> Próximas metas
        </div>
        <div className='space-y-3 overflow-y-auto pr-1 h-full'>
          {goalItems.map((achievement, index) => (
            <div
              key={achievement?.id ?? index}
              className='rounded-xl border border-white/10 bg-white/5 p-3'
            >
              {achievement ? (
                <>
                  <p className='text-xs font-black uppercase tracking-widest text-slate-400'>
                    {achievement.rarity}
                  </p>
                  <p className='text-sm font-bold text-white mt-1'>
                    {achievement.name}
                  </p>
                  <p className='text-xs text-slate-400 mt-1'>
                    {achievement.description}
                  </p>
                </>
              ) : (
                <div className='h-12 w-full rounded-lg bg-white/10 animate-pulse' />
              )}
            </div>
          ))}
          {!loading && nextUnlocks.length === 0 && (
            <p className='text-center text-xs text-slate-500'>
              Todas as conquistas desbloqueadas!
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
}
