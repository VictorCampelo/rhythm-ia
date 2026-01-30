'use client';
import { Card, CardContent } from '@/components/ui/card';

export function CommunityResultsLoading() {
  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 relative'>
      <div className='relative max-w-7xl mx-auto p-4 sm:p-6 md:p-8 min-w-0'>
        <div className='grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 min-w-0'>
          <div className='lg:col-span-2 space-y-4 sm:space-y-6 min-w-0'>
            {Array.from({ length: 5 }).map((_, i) => (
              <Card
                key={i}
                className='bg-slate-800/50 border-slate-700/50 h-48 animate-pulse min-w-0 overflow-hidden'
              >
                <CardContent className='p-3 sm:p-4'>
                  <div className='flex items-center gap-3 mb-4'>
                    <div className='w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-700/50 flex-shrink-0'></div>
                    <div className='flex-1 min-w-0'>
                      <div className='h-4 bg-slate-700/50 rounded mb-2'></div>
                      <div className='h-3 bg-slate-700/50 rounded w-1/2'></div>
                    </div>
                  </div>
                  <div className='grid grid-cols-2 gap-3 sm:gap-4 mb-4'>
                    <div className='h-14 sm:h-16 bg-slate-700/50 rounded-lg'></div>
                    <div className='h-14 sm:h-16 bg-slate-700/50 rounded-lg'></div>
                  </div>
                  <div className='flex justify-between gap-2 flex-wrap'>
                    <div className='flex gap-2'>
                      <div className='h-8 w-14 sm:w-16 bg-slate-700/50 rounded-full'></div>
                      <div className='h-8 w-14 sm:w-16 bg-slate-700/50 rounded-full'></div>
                      <div className='h-8 w-14 sm:w-16 bg-slate-700/50 rounded-full'></div>
                    </div>
                    <div className='h-4 w-16 sm:w-20 bg-slate-700/50 rounded'></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className='lg:col-span-1 space-y-4 sm:space-y-6 min-w-0'>
            {Array.from({ length: 3 }).map((_, i) => (
              <Card
                key={i}
                className='bg-slate-800/50 border-slate-700/50 h-56 sm:h-64 animate-pulse min-w-0 overflow-hidden'
              >
                <CardContent className='p-3 sm:p-4'>
                  <div className='h-5 sm:h-6 bg-slate-700/50 rounded mb-4'></div>
                  <div className='space-y-2 sm:space-y-3'>
                    {Array.from({ length: 4 }).map((_, j) => (
                      <div
                        key={j}
                        className='h-10 sm:h-12 bg-slate-700/50 rounded'
                      ></div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
