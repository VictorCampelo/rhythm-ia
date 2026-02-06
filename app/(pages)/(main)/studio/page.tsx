'use client';

import { Suspense, useEffect, useState } from 'react';
import StudioClient from './client';

function MobileWarning() {
  return (
    <div className='min-h-screen flex flex-col items-center justify-center p-6 bg-slate-900 text-white'>
      <div className='text-center max-w-md'>
        <div className='text-6xl mb-4'>🖥️</div>
        <h1 className='text-2xl font-bold mb-4'>Desktop Required</h1>
        <p className='text-slate-400 mb-6'>
          The Studio is optimized for desktop use. Please access this page from
          a computer for the best experience.
        </p>
        <p className='text-sm text-slate-500'>
          Minimum recommended screen width: 1024px
        </p>
      </div>
    </div>
  );
}

export default function StudioPage() {
  const [isMobile, setIsMobile] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkViewport = () => {
      setIsMobile(window.innerWidth < 1024);
      setIsLoading(false);
    };

    checkViewport();
    window.addEventListener('resize', checkViewport);

    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (isMobile) {
    return <MobileWarning />;
  }

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <StudioClient />
    </Suspense>
  );
}
