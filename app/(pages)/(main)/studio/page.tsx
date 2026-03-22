'use client';

import { useIntl } from '@/providers/IntlProvider';
import { Suspense, useEffect, useState } from 'react';
import StudioClient from './client';

function MobileWarning() {
  const { t } = useIntl();
  return (
    <div className='min-h-screen flex flex-col items-center justify-center p-6 bg-slate-900 text-white'>
      <div className='text-center max-w-md'>
        <div className='text-6xl mb-4'>{t('mobileWarning.icon', 'studio')}</div>
        <h1 className='text-2xl font-bold mb-4'>
          {t('mobileWarning.title', 'studio')}
        </h1>
        <p className='text-slate-400 mb-6'>
          {t('mobileWarning.description', 'studio')}
        </p>
        <p className='text-sm text-slate-500'>
          {t('mobileWarning.resolution', 'studio')}
        </p>
      </div>
    </div>
  );
}

export default function StudioPage() {
  const { t } = useIntl();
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
    return (
      <div className='min-h-screen flex items-center justify-center bg-slate-900 text-white'>
        {t('loadingMusic', 'studio')}
      </div>
    );
  }

  if (isMobile) {
    return <MobileWarning />;
  }

  return (
    <Suspense
      fallback={
        <div className='min-h-screen flex items-center justify-center bg-slate-900 text-white'>
          {t('loadingMusic', 'studio')}
        </div>
      }
    >
      <StudioClient />
    </Suspense>
  );
}
