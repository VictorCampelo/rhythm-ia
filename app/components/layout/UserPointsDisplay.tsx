'use client';

import { Coins } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useUserData } from '@/contexts/UserDataContext';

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
    <Badge className='flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 text-yellow-300 border border-yellow-500/30 hover:from-yellow-500/30 hover:to-orange-500/30 transition-all duration-300'>
      <Coins className='w-3.5 h-3.5' />
      <span className='font-semibold text-sm'>
        {points?.toLocaleString() || 0}
      </span>
    </Badge>
  );
}
