'use client';

import { useEffect } from 'react';
import { preloadImages } from './use-image-cache';
import { Music } from '@/lib/types/collections';

export function useMusicImageCache(musics: Music[]) {
  useEffect(() => {
    const imageUrls = musics
      .map(music => music.imageUrl)
      .filter(Boolean) as string[];

    if (imageUrls.length > 0) {
      preloadImages(imageUrls).catch(console.error);
    }
  }, [musics]);
}
