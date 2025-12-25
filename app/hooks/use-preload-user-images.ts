'use client';

import { useEffect } from 'react';
import { preloadImages } from './use-image-cache';
import { GameResultWithUser } from '@/lib/types/collections';

export function usePreloadUserImages(leaderboard: GameResultWithUser[]) {
  useEffect(() => {
    const userImageUrls = leaderboard
      .map(item => item.user?.image)
      .filter(Boolean) as string[];

    if (userImageUrls.length > 0) {
      preloadImages(userImageUrls).catch(console.error);
    }
  }, [leaderboard]);
}
