'use client';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Coins, Crown } from 'lucide-react';
import { UserPoints } from './UserPoints';

export function UserPremiumCardDetails(props: {
  t: (key: string, scope?: string) => string;
  userPoints: UserPoints;
}) {
  return (
    <Card className='mb-4 sm:mb-6'>
      <CardContent className='p-4 sm:p-6'>
        <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
          <div className='flex items-center space-x-3'>
            <Coins className='w-6 h-6 sm:w-8 sm:h-8 text-yellow-400' />
            <div>
              <h3 className='text-lg sm:text-xl font-bold text-yellow-400'>
                {props.userPoints.points}
              </h3>
              <p className='text-xs sm:text-sm text-muted-foreground'>
                {props.t('yourPoints', 'store')}
              </p>
            </div>
          </div>
          <div className='text-left sm:text-right'>
            <p className='text-xs sm:text-sm text-muted-foreground mb-2'>
              {props.t('usePointsDescription', 'store')}
            </p>
            <p className='text-xs text-muted-foreground'>
              {props.t('earnPointsDescription', 'store')}
            </p>
            {props.userPoints.hasActiveSubscription && (
              <Badge className='bg-green-500/20 text-green-400 border-green-500/30 mt-2'>
                <Crown className='w-3 h-3 mr-1' />
                {props.t('premiumActive', 'store')}
              </Badge>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
