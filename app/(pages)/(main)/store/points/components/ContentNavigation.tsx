'use client';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export function ContentNavigation(props: {
  t: (key: string, defaultValue?: string) => string;
}) {
  return (
    <div className='flex items-center gap-4 mb-6'>
      <Link
        href='/store'
        className='p-2 hover:bg-muted/50 rounded-lg transition-colors'
      >
        <ArrowLeft className='w-5 h-5' />
      </Link>
      <div>
        <h1 className='text-2xl sm:text-3xl font-bold'>
          {props.t('title', 'points')}
        </h1>
        <p className='text-sm sm:text-base text-muted-foreground'>
          {props.t('usePointsDescription', 'points')}
        </p>
      </div>
    </div>
  );
}
