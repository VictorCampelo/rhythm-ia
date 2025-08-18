import { imageCache } from '@/hooks/useImageCache';

export const imageCacheUtils = {
  clearCache: () => {
    imageCache.clearCache();
  },

  getCacheSize: () => {
    return imageCache.getCacheSize?.() || 0;
  },

  preloadCriticalImages: async () => {
    const criticalImages = [
      '/placeholder-logo.png',
      '/placeholder-user.jpg',
      '/placeholder.jpg',
    ];

    try {
      await Promise.all(
        criticalImages.map(url => imageCache.preloadImage(url))
      );
    } catch (error) {
      console.warn('Failed to preload some critical images:', error);
    }
  },

  preloadUserImages: async (imageUrls: string[]) => {
    try {
      await Promise.all(
        imageUrls
          .filter(Boolean)
          .map(url => imageCache.preloadImage(url))
      );
    } catch (error) {
      console.warn('Failed to preload some user images:', error);
    }
  },

  preloadMusicImages: async (imageUrls: string[]) => {
    try {
      await Promise.all(
        imageUrls
          .filter(Boolean)
          .map(url => imageCache.preloadImage(url))
      );
    } catch (error) {
      console.warn('Failed to preload some music images:', error);
    }
  },
};
