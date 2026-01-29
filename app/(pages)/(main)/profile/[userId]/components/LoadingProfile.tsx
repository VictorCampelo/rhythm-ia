'use client';
import { Skeleton } from '@/components/ui/skeleton';

export function LoadingProfile() {
  return (
    <div className='container mx-auto p-4 sm:p-6 lg:p-8'>
      <Skeleton className='h-32 w-32 rounded-full mx-auto' />
      <Skeleton className='h-8 w-48 mx-auto mt-4' />
      <div className='grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 sm:mt-8'>
        <Skeleton className='h-24 w-full' />
        <Skeleton className='h-24 w-full' />
        <Skeleton className='h-24 w-full' />
      </div>
      <div className='mt-6 sm:mt-8'>
        <Skeleton className='h-8 w-32 mb-4' />
        <Skeleton className='h-48 w-full' />
      </div>
      <div className='mt-6 sm:mt-8'>
        <Skeleton className='h-8 w-32 mb-4' />
        <Skeleton className='h-48 w-full' />
      </div>
    </div>
  );
}
