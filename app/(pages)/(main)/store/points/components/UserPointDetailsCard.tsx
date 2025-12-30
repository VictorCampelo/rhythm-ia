'use client';
import { Card, CardContent } from '@/components/ui/card';
import { Coins } from 'lucide-react';

export function UserPointDetailsCard(props: {
  t: (key: string, defaultValue?: string) => string;
  points: number;
}) {
  return (
    <Card className='mb-6'>
      <CardContent className='p-4 sm:p-6'>
        <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
          <div className='flex items-center space-x-3'>
            <Coins className='w-6 h-6 sm:w-8 sm:h-8 text-yellow-400' />
            <div>
              <h3 className='text-lg sm:text-xl font-bold text-yellow-400'>
                {props.points}
              </h3>
              <p className='text-xs sm:text-sm text-muted-foreground'>
                {props.t('yourCurrentPoints', 'points')}
              </p>
            </div>
          </div>
          <div className='text-left sm:text-right'>
            <p className='text-xs sm:text-sm text-muted-foreground mb-2'>
              {props.t('usePointsDescription', 'points')}
            </p>
            <p className='text-xs text-muted-foreground'>
              {props.t('earnPointsDescription', 'points')}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
