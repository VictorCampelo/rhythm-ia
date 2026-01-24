'use client';

import { Badge } from '@/components/ui/badge';
import { Achievement } from '@/lib/types/collections';
import { motion } from 'framer-motion';
import { Coins, Lock } from 'lucide-react';

interface ExperimentalAchievementCardProps {
  achievement: Achievement;
  unlocked: boolean;
  unlockedAt?: string;
}

export function ExperimentalAchievementCard({
  achievement,
  unlocked,
  unlockedAt,
}: ExperimentalAchievementCardProps) {
  const rarityColor = getRarityColor(achievement.rarity);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative rounded-2xl border bg-slate-900/40 p-3 shadow-lg transition ${
        unlocked
          ? 'border-yellow-400/30 shadow-yellow-500/10'
          : 'border-white/5 opacity-70'
      }`}
    >
      <div className='flex items-start justify-between gap-2'>
        <div
          className={`text-3xl ${unlocked ? 'drop-shadow-[0_0_8px_rgba(255,255,255,0.2)]' : 'grayscale'}`}
        >
          {achievement.icon}
        </div>
        <Badge className={`text-[10px] uppercase font-black ${rarityColor}`}>
          {achievement.rarity}
        </Badge>
      </div>
      <h3
        className={`mt-3 text-sm font-black tracking-tight ${unlocked ? 'text-white' : 'text-slate-400'}`}
      >
        {achievement.name}
      </h3>
      <p className='mt-1 text-xs text-slate-400 line-clamp-2'>
        {achievement.description}
      </p>
      <div className='mt-3 flex items-center justify-between rounded-xl border border-white/5 bg-white/5 px-2 py-1 text-[10px] font-bold uppercase tracking-tight text-slate-200'>
        <span className='flex items-center gap-1 text-slate-400'>
          <Lock className='h-3.5 w-3.5' />
          {achievement.requirements.value.toLocaleString()}{' '}
          {achievement.requirements.type.replace('_', ' ')}
        </span>
        <span className='flex items-center gap-1 text-yellow-400'>
          <Coins className='h-3.5 w-3.5' />+{achievement.pointsReward}
        </span>
      </div>
      {unlocked && unlockedAt && (
        <p className='mt-2 text-[10px] font-semibold uppercase tracking-widest text-emerald-300'>
          {new Date(unlockedAt).toLocaleDateString()}
        </p>
      )}
    </motion.div>
  );
}

function getRarityColor(rarity: string) {
  if (rarity === 'legendary') return 'bg-yellow-400 text-black';
  if (rarity === 'epic') return 'bg-purple-500 text-white';
  if (rarity === 'rare') return 'bg-blue-500 text-white';
  return 'bg-slate-600 text-white';
}
