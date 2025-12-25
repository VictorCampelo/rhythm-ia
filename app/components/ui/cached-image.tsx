'use client';

import { useImageCache } from '@/hooks/use-image-cache';
import { cn } from '@/lib/utils/tw-merge';
import { Skeleton } from '@/components/ui/skeleton';
import Image from 'next/image';

interface CachedImageProps {
  src?: string | null;
  alt?: string;
  className?: string;
  fallback?: React.ReactNode;
  loading?: 'lazy' | 'eager';
  onLoad?: () => void;
  onError?: () => void;
}

export function CachedImage({
  src,
  alt,
  className,
  fallback,
  loading = 'lazy',
  onLoad,
  onError,
}: CachedImageProps) {
  const { loaded, error, isCached } = useImageCache(src);

  if (!src) {
    return fallback ? <>{fallback}</> : null;
  }

  if (error) {
    return fallback ? (
      <>{fallback}</>
    ) : (
      <div
        className={cn(
          'bg-gray-200 flex items-center justify-center',
          className
        )}
      >
        <span className='text-gray-500 text-sm'>Failed to load</span>
      </div>
    );
  }

  if (!loaded) {
    return <Skeleton className={className} />;
  }

  return (
    <Image
      src={src}
      alt={alt || ''}
      loading={loading}
      fill
      className={cn(
        'transition-opacity duration-200',
        isCached && 'opacity-90',
        className
      )}
      onLoad={onLoad}
      onError={onError}
    />
  );
}
