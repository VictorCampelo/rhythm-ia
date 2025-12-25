'use client';

import { useImageCache } from '@/hooks/use-image-cache';
import { cn } from '@/lib/utils/tw-merge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface CachedAvatarProps {
  src?: string | null;
  alt?: string;
  fallback?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const sizeClasses = {
  sm: 'w-8 h-8',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
  xl: 'w-20 h-20',
};

export function CachedAvatar({
  src,
  alt,
  fallback,
  className,
  size = 'md',
}: CachedAvatarProps) {
  const { loaded, error, isCached } = useImageCache(src);

  const getFallbackText = () => {
    if (fallback) return fallback;
    if (alt) return alt.charAt(0).toUpperCase();
    return '?';
  };

  return (
    <Avatar className={cn(sizeClasses[size], className)}>
      {src && loaded && !error && (
        <AvatarImage
          src={src}
          alt={alt}
          className={cn(isCached && 'opacity-90')}
        />
      )}
      <AvatarFallback className='text-sm font-medium'>
        {getFallbackText()}
      </AvatarFallback>
    </Avatar>
  );
}
