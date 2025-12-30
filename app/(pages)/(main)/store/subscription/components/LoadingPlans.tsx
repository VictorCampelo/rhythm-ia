'use client';
import { Loader2 } from 'lucide-react';

export function LoadingPlans(props: {
  t: (key: string, scope: string) => string;
}) {
  return (
    <div className='flex justify-center items-center py-12'>
      <div className='text-center'>
        <Loader2 className='w-8 h-8 animate-spin mx-auto mb-4 text-muted-foreground' />
        <p className='text-muted-foreground'>
          {props.t('loadingPlans', 'subscription')}
        </p>
      </div>
    </div>
  );
}
