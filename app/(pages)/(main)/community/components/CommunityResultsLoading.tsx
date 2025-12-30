'use client';
import { Card, CardContent } from '@/components/ui/card';

export function CommunityResultsLoading() {
  return (
    <div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
      <div className='lg:col-span-2 space-y-6'>
        {new Array(5).map((_, i) => (
          <Card
            key={i}
            className='bg-slate-800/50 border-slate-700/50 h-48 animate-pulse'
          >
            <CardContent className='p-4'>
              <div className='flex items-center gap-3 mb-4'>
                <div className='w-10 h-10 rounded-full bg-slate-700/50'></div>
                <div className='flex-1'>
                  <div className='h-4 bg-slate-700/50 rounded mb-2'></div>
                  <div className='h-3 bg-slate-700/50 rounded w-1/2'></div>
                </div>
              </div>
              <div className='grid grid-cols-2 gap-4 mb-4'>
                <div className='h-16 bg-slate-700/50 rounded-lg'></div>
                <div className='h-16 bg-slate-700/50 rounded-lg'></div>
              </div>
              <div className='flex justify-between'>
                <div className='flex gap-2'>
                  <div className='h-8 w-16 bg-slate-700/50 rounded-full'></div>
                  <div className='h-8 w-16 bg-slate-700/50 rounded-full'></div>
                  <div className='h-8 w-16 bg-slate-700/50 rounded-full'></div>
                </div>
                <div className='h-4 w-20 bg-slate-700/50 rounded'></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className='lg:col-span-1 space-y-6'>
        {new Array(3).map((_, i) => (
          <Card
            key={i}
            className='bg-slate-800/50 border-slate-700/50 h-64 animate-pulse'
          >
            <CardContent className='p-4'>
              <div className='h-6 bg-slate-700/50 rounded mb-4'></div>
              <div className='space-y-3'>
                {new Array(4).map((_, j) => (
                  <div key={j} className='h-12 bg-slate-700/50 rounded'></div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
