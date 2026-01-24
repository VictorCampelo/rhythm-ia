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
    <Card className='bg-slate-800/40 border border-slate-700/50 mb-3'>
      <CardContent className='p-3'>
        <div className='flex items-center justify-between gap-3'>
          <div className='flex items-center gap-2.5'>
            <div className='p-2 rounded-lg bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border border-yellow-500/30'>
              <Coins className='w-5 h-5 text-yellow-400' />
            </div>
            <div>
              <h3 className='text-xl font-black text-yellow-300'>
                {props.userPoints.points.toLocaleString()}
              </h3>
              <p className='text-xs text-slate-400'>
                {props.t('yourPoints', 'store')}
              </p>
            </div>
          </div>
          {props.userPoints.hasActiveSubscription && (
            <Badge className='bg-green-500/20 text-green-400 border-green-500/30'>
              <Crown className='w-3 h-3 mr-1' />
              {props.t('premiumActive', 'store')}
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
