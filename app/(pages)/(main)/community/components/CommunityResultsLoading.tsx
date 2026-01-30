'use client';
import { Card, CardContent } from '@/components/ui/card';

export function CommunityResultsLoading() {
  return (
    <div className='h-[calc(100vh-3.5rem)] overflow-hidden flex flex-col bg-slate-950 text-slate-50 relative'>
      <div className='relative z-10 flex-1 flex flex-col min-h-0'>
        {/* Fixed Header Skeleton */}
        <div className='shrink-0 p-4 sm:p-6 pb-2 space-y-4'>
          <div className='flex flex-col lg:flex-row items-center justify-between gap-6'>
            <div className='flex items-center gap-4'>
              <div className='w-12 h-12 rounded-2xl bg-white/5 animate-pulse' />
              <div className='space-y-2'>
                <div className='h-6 w-32 bg-white/5 rounded animate-pulse' />
                <div className='h-3 w-48 bg-white/5 rounded animate-pulse' />
              </div>
            </div>
            <div className='w-full lg:w-[320px] h-11 bg-white/5 rounded-xl animate-pulse' />
            <div className='hidden xl:flex gap-4'>
              <div className='w-24 h-10 bg-white/5 rounded-xl animate-pulse' />
              <div className='w-24 h-10 bg-white/5 rounded-xl animate-pulse' />
            </div>
          </div>
          <div className='h-10 w-full bg-white/5 rounded-2xl animate-pulse' />
        </div>

        {/* Scrollable Content Skeleton */}
        <div className='flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8'>
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 max-w-[1800px] mx-auto w-full'>
            {Array.from({ length: 8 }).map((_, i) => (
              <Card
                key={i}
                className='bg-slate-900/40 border-white/5 h-32 animate-pulse rounded-2xl overflow-hidden'
              >
                <CardContent className='p-4'>
                  <div className='flex items-center gap-3 mb-4'>
                    <div className='w-10 h-10 rounded-xl bg-white/5 flex-shrink-0'></div>
                    <div className='flex-1 space-y-2'>
                      <div className='h-4 bg-white/5 rounded-full w-1/3'></div>
                      <div className='h-2.5 bg-white/5 rounded-full w-1/4'></div>
                    </div>
                  </div>
                  <div className='h-12 bg-white/5 rounded-xl'></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
