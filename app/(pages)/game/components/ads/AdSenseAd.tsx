'use client';

import { useEffect, useRef } from 'react';

interface AdSenseAdProps {
  adSlot: string;
  adFormat?: 'auto' | 'rectangle' | 'vertical' | 'horizontal';
  fullWidthResponsive?: boolean;
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle: any[];
  }
}

export function AdSenseAd({
  adSlot,
  adFormat = 'auto',
  fullWidthResponsive = true,
  className = '',
}: AdSenseAdProps) {
  const adRef = useRef<HTMLModElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hasPushedRef = useRef(false);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      !adRef.current ||
      !containerRef.current
    ) {
      return;
    }

    // Check if container has dimensions before loading ad
    const checkAndLoadAd = () => {
      if (hasPushedRef.current) return;

      if (containerRef.current && adRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const hasDimensions = rect.width > 0 && rect.height > 0;

        if (hasDimensions) {
          try {
            (window.adsbygoogle = window.adsbygoogle || []).push({});
            hasPushedRef.current = true;
          } catch (err) {
            console.error('AdSense error:', err);
          }
        }
      }
    };

    // Initial check after a small delay
    const initialTimeout = setTimeout(checkAndLoadAd, 100);

    // Use ResizeObserver to detect when container gets dimensions
    let resizeObserver: ResizeObserver | null = null;

    if (containerRef.current && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        checkAndLoadAd();
      });
      resizeObserver.observe(containerRef.current);
    }

    // Fallback: check periodically
    const intervalId = setInterval(checkAndLoadAd, 500);

    return () => {
      clearTimeout(initialTimeout);
      clearInterval(intervalId);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`w-full flex justify-center ${className}`}
    >
      <ins
        ref={adRef}
        className='adsbygoogle'
        style={{ display: 'block', minWidth: '320px', minHeight: '250px' }}
        data-ad-client='ca-pub-2896676192948976'
        data-ad-slot={adSlot}
        data-ad-format={adFormat}
        data-full-width-responsive={fullWidthResponsive.toString()}
      />
    </div>
  );
}
