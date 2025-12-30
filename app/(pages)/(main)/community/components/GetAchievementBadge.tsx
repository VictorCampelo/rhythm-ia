'use client';
import { Crown, Star, Target, Zap } from 'lucide-react';

export const GetAchievementBadge = (
  score: number,
  accuracy: number,
  t: any
) => {
  if (accuracy === 100)
    return {
      text: t('community.perfect', 'community'),
      color: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/50',
      icon: <Crown className='w-3 h-3' />,
    };
  if (accuracy > 98)
    return {
      text: t('community.legendary', 'community'),
      color: 'bg-purple-500/20 text-purple-300 border-purple-500/50',
      icon: <Star className='w-3 h-3' />,
    };
  if (accuracy > 95)
    return {
      text: t('community.epic', 'community'),
      color: 'bg-blue-500/20 text-blue-300 border-blue-500/50',
      icon: <Zap className='w-3 h-3' />,
    };
  if (score > 100000)
    return {
      text: t('community.master', 'community'),
      color: 'bg-green-500/20 text-green-300 border-green-500/50',
      icon: <Target className='w-3 h-3' />,
    };
  return null;
};
