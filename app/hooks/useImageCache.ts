'use client';

import { useState, useEffect, useRef } from 'react';

interface CachedImage {
  src: string;
  element: HTMLImageElement;
  loaded: boolean;
  error: boolean;
}

class ImageCache {
  private cache = new Map<string, CachedImage>();
  private maxSize = 50;

  async preloadImage(src: string): Promise<CachedImage> {
    if (this.cache.has(src)) {
      return this.cache.get(src)!;
    }

    return new Promise((resolve, reject) => {
      const img = new Image();
      const cachedImage: CachedImage = {
        src,
        element: img,
        loaded: false,
        error: false,
      };

      img.onload = () => {
        cachedImage.loaded = true;
        this.addToCache(src, cachedImage);
        resolve(cachedImage);
      };

      img.onerror = () => {
        cachedImage.error = true;
        reject(new Error(`Failed to load image: ${src}`));
      };

      img.src = src;
    });
  }

  private addToCache(src: string, cachedImage: CachedImage) {
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value || '';
      this.cache.delete(firstKey);
    }
    this.cache.set(src, cachedImage);
  }

  getImage(src: string): CachedImage | undefined {
    return this.cache.get(src);
  }

  isCached(src: string): boolean {
    return this.cache.has(src);
  }

  getCacheSize(): number {
    return this.cache.size;
  }

  clearCache() {
    this.cache.clear();
  }
}

const imageCache = new ImageCache();

export function useImageCache(src: string | null | undefined) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!src) {
      setLoaded(false);
      setError(false);
      setImageSrc(null);
      return;
    }

    setLoaded(false);
    setError(false);
    setImageSrc(src);

    const loadImage = async () => {
      if (!src) return;

      try {
        await imageCache.preloadImage(src as string);
        if (mountedRef.current) {
          setLoaded(true);
        }
      } catch {
        if (mountedRef.current) {
          setError(true);
        }
      }
    };

    loadImage();
  }, [src]);

  return {
    loaded,
    error,
    imageSrc,
    isCached: src ? imageCache.isCached(src) : false,
  };
}

export function preloadImages(
  urls: (string | null | undefined)[]
): Promise<void[]> {
  return Promise.all(
    urls
      .filter((url): url is string => Boolean(url))
      .map(url => imageCache.preloadImage(url).then(() => {}))
  );
}

export { imageCache };
