"use client";

import { useEffect } from 'react';
import { preloadImages } from '@/hooks/useImageCache';

const CRITICAL_IMAGES = [
  '/placeholder-logo.png',
  '/placeholder-user.jpg',
  '/placeholder.jpg',
];

export function ImagePreloader() {
  useEffect(() => {
    preloadImages(CRITICAL_IMAGES).catch(console.error);
  }, []);

  return null;
}
