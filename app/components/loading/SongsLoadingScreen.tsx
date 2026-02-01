'use client';

import { Loader2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export function SongsLoadingScreen() {
  return (
    <div className='h-full flex flex-col bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 relative overflow-hidden'>
      {/* Animated Background */}
      <div className='absolute inset-0'>
        <div className='absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,rgba(120,119,198,0.12),transparent_60%)]' />
        <div className='absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,119,198,0.08),transparent_60%)]' />
        <div className='absolute inset-0 bg-[radial-gradient(circle_at_40%_40%,rgba(59,130,246,0.06),transparent_60%)]' />
        <div className='absolute inset-0 bg-gradient-to-t from-slate-950/20 via-transparent to-slate-950/10' />
      </div>

      {/* Content */}
      <div className='relative z-10 flex-1 flex flex-col min-h-0'>
        {/* Header Skeleton */}
        <div className='p-6'>
          <div className='flex items-center justify-center mb-4'>
            <Skeleton className='h-8 w-48 bg-slate-800/60' />
          </div>
        </div>

        {/* Main Content Area */}
        <div className='flex-1 flex flex-col min-h-0 px-6 pb-6'>
          {/* Tabs Skeleton */}
          <div className='flex-shrink-0 mb-6'>
            <div className='bg-slate-900/60 backdrop-blur-xl rounded-xl border border-slate-700/50 p-3'>
              <div className='flex md:flex-col items-center justify-between md:justify-center gap-2'>
                {Array.from({ length: 8 }).map((_, i) => (
                  <Skeleton
                    key={i}
                    className='w-10 h-10 rounded-lg bg-slate-800/60'
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Content Area Skeleton */}
          <div className='flex-1 bg-slate-900/40 backdrop-blur-xl rounded-xl border border-slate-700/50 shadow-2xl overflow-hidden'>
            <div className='p-6 h-full'>
              {/* Grid Layout Skeleton */}
              <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 h-full'>
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className='flex flex-col space-y-3'>
                    {/* Album Art Skeleton */}
                    <Skeleton className='aspect-square w-full rounded-lg bg-slate-800/60' />

                    {/* Song Info Skeleton */}
                    <div className='space-y-2'>
                      <Skeleton className='h-4 w-3/4 bg-slate-800/60' />
                      <Skeleton className='h-3 w-1/2 bg-slate-800/60' />
                    </div>

                    {/* Action Button Skeleton */}
                    <Skeleton className='h-8 w-full rounded-md bg-slate-800/60' />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Loading Indicator Overlay */}
      <div className='absolute inset-0 flex items-center justify-center bg-slate-950/20 backdrop-blur-sm z-20'>
        <div className='bg-slate-900/90 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-8 shadow-2xl'>
          <div className='flex flex-col items-center space-y-4'>
            <Loader2 className='w-8 h-8 text-purple-400 animate-spin' />
            <div className='text-center'>
              <h3 className='text-lg font-semibold text-white mb-2'>
                Loading Your Music
              </h3>
              <p className='text-slate-300 text-sm'>
                Preparing your personalized experience...
              </p>
            </div>
            <div className='flex space-x-1'>
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className='w-2 h-2 bg-purple-400 rounded-full animate-pulse'
                  style={{
                    animationDelay: `${i * 0.2}s`,
                    animationDuration: '1.5s',
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
