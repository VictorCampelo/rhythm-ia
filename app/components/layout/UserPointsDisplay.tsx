'use client';

import { Badge } from '@/components/ui/badge';
import { useUserData } from '@/contexts/UserDataContext';
import { Coins } from 'lucide-react';

export function UserPointsDisplay() {
  const { points, loading, isAuthenticated } = useUserData();

  if (!isAuthenticated) {
    return null;
  }

  if (loading) {
    return (
      <div className='flex items-center gap-2 px-3 py-1.5 bg-yellow-500/10 rounded-full border border-yellow-500/20'>
        <div className='w-4 h-4 bg-yellow-500/50 rounded animate-pulse'></div>
        <div className='w-8 h-4 bg-yellow-500/50 rounded animate-pulse'></div>
      </div>
    );
  }

  return (
    <Badge className='flex items-center gap-1 h-9 px-3 py-0 rounded-full bg-gradient-to-r from-yellow-500/15 to-orange-500/15 text-yellow-200 border border-yellow-500/25 hover:from-yellow-500/25 hover:to-orange-500/25 transition-all duration-200'>
      <Coins className='w-3.5 h-3.5' />
      <span className='font-bold text-[11px] leading-none uppercase tracking-tight'>
        {points?.toLocaleString() || 0}
      </span>
    </Badge>
  );
}
