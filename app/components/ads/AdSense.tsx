'use client';

import { usePathname } from 'next/navigation';
import Script from 'next/script';

const EXCLUDED_PATHS = ['/game', '/auth', '/studio', '/admin'];

export function AdSense() {
  const pathname = usePathname();

  // Don't render ads on behavioral, complex, or low-content pages
  const shouldShowAds = !EXCLUDED_PATHS.some(path => pathname.startsWith(path));

  if (!shouldShowAds) return null;

  return (
    <Script
      id='adsense-init'
      strategy='afterInteractive'
      src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2896676192948976'
      crossOrigin='anonymous'
    />
  );
}
