'use client';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle, Crown } from 'lucide-react';
import { UserPoints } from './UserPoints';

export function ActiveUserSubscriptionCard(props: {
  t: (key: string, scope: string) => string;
  userPoints: UserPoints;
}) {
  return (
    <Card className='mb-6 border-green-500/30 bg-green-500/5'>
      <CardContent className='p-4 sm:p-6'>
        <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
          <div className='flex items-center space-x-3'>
            <div className='w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center'>
              <Crown className='w-4 h-4 sm:w-5 sm:h-5 text-white' />
            </div>
            <div>
              <h3 className='text-base sm:text-lg font-bold text-green-400'>
                {props.userPoints.subscriptionType?.includes('plus')
                  ? props.t('premiumPlusActive', 'subscription')
                  : props.t('premiumActive', 'subscription')}
              </h3>
              <p className='text-xs sm:text-sm text-muted-foreground'>
                {props.userPoints.subscriptionType?.includes('yearly')
                  ? props.t('annualPlan', 'subscription')
                  : props.t('monthlyPlan', 'subscription')}
              </p>
            </div>
          </div>
          <div className='text-left sm:text-right'>
            <Badge className='bg-green-500/20 text-green-400 border-green-500/30'>
              <CheckCircle className='w-3 h-3 mr-1' />
              {props.t('allFeaturesUnlocked', 'subscription')}
            </Badge>
            <p className='text-xs text-muted-foreground mt-1'>
              {props.t('enjoyUnlimitedAccess', 'subscription')}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
