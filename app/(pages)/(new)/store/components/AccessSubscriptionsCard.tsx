'use client';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle, Crown } from 'lucide-react';
import { UserPoints } from './UserPoints';

export function AccessSubscriptionsCard(props: {
  t: (key: string, scope?: string) => string;
  userPoints: UserPoints;
}) {
  return (
    <Card className='bg-green-500/10 border border-green-500/30 mb-3'>
      <CardContent className='p-3'>
        <div className='flex items-center justify-between gap-3'>
          <div className='flex items-center gap-2.5'>
            <div className='p-2 rounded-lg bg-gradient-to-br from-green-500/30 to-emerald-500/30 border border-green-500/40'>
              <Crown className='w-5 h-5 text-green-300' />
            </div>
            <div>
              <h3 className='text-base font-bold text-green-300'>
                {props.userPoints.subscriptionType?.includes('plus')
                  ? props.t('premiumPlusActive', 'store')
                  : props.t('premiumActive', 'store')}
              </h3>
              <p className='text-xs text-slate-400'>
                {props.userPoints.subscriptionType?.includes('yearly')
                  ? props.t('annualPlan', 'store')
                  : props.t('monthlyPlan', 'store')}
              </p>
            </div>
          </div>
          <Badge className='bg-green-500/20 text-green-400 border-green-500/30'>
            <CheckCircle className='w-3 h-3 mr-1' />
            {props.t('allFeaturesUnlocked', 'store')}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}
