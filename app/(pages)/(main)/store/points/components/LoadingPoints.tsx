'use client';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

export function LoadingPoints() {
  return (
    <div className='container mx-auto px-4 py-6 sm:py-8 max-w-6xl'>
      <div className='mb-6 sm:mb-8'>
        <div className='flex items-center gap-4 mb-6'>
          <div className='p-2 bg-muted/50 rounded-lg animate-pulse'>
            <div className='w-5 h-5 bg-muted rounded'></div>
          </div>
          <div>
            <div className='h-8 w-32 bg-muted/50 rounded animate-pulse mb-2'></div>
            <div className='h-4 w-64 bg-muted/50 rounded animate-pulse'></div>
          </div>
        </div>

        <Card className='mb-6'>
          <CardContent className='p-4 sm:p-6'>
            <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
              <div className='flex items-center space-x-3'>
                <div className='w-6 h-6 sm:w-8 sm:h-8 bg-muted/50 rounded animate-pulse'></div>
                <div>
                  <div className='h-6 w-16 bg-muted/50 rounded animate-pulse mb-1'></div>
                  <div className='h-4 w-24 bg-muted/50 rounded animate-pulse'></div>
                </div>
              </div>
              <div className='text-left sm:text-right'>
                <div className='h-4 w-48 bg-muted/50 rounded animate-pulse mb-2'></div>
                <div className='h-3 w-40 bg-muted/50 rounded animate-pulse'></div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4 sm:gap-6'>
          {[...Array(4)].map((_, index) => (
            <Card key={index} className='relative overflow-hidden'>
              <CardHeader className='pb-3'>
                <div className='text-center'>
                  <div className='w-16 h-16 mx-auto mb-3 bg-muted/50 rounded-full animate-pulse'></div>
                  <div className='h-6 w-24 bg-muted/50 rounded animate-pulse mx-auto mb-2'></div>
                  <div className='h-4 w-32 bg-muted/50 rounded animate-pulse mx-auto'></div>
                </div>
              </CardHeader>
              <CardContent className='pt-0'>
                <div className='text-center mb-4'>
                  <div className='h-8 w-20 bg-muted/50 rounded animate-pulse mx-auto mb-2'></div>
                  <div className='h-4 w-16 bg-muted/50 rounded animate-pulse mx-auto'></div>
                </div>
                <div className='space-y-2 mb-6'>
                  {[...Array(3)].map((_, featureIndex) => (
                    <div key={featureIndex} className='flex items-center gap-2'>
                      <div className='w-4 h-4 bg-muted/50 rounded animate-pulse'></div>
                      <div className='h-4 flex-1 bg-muted/50 rounded animate-pulse'></div>
                    </div>
                  ))}
                </div>
                <div className='h-10 w-full bg-muted/50 rounded animate-pulse'></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
