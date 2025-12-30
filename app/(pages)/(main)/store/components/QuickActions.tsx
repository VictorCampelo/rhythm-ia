'use client';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight, Coins, Crown } from 'lucide-react';
import Link from 'next/link';

export function QuickActions(props: {
  t: (key: string, scope?: string) => string;
}) {
  return (
    <div className='grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6 sm:mb-8'>
      <Link href='/store/points'>
        <Card className='hover:bg-muted/50 transition-colors cursor-pointer border-yellow-500/30 bg-yellow-500/5'>
          <CardContent className='p-4 sm:p-6'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center space-x-3'>
                <div className='w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-full flex items-center justify-center'>
                  <Coins className='w-4 h-4 sm:w-5 sm:h-5 text-white' />
                </div>
                <div>
                  <h3 className='text-base sm:text-lg font-bold text-yellow-400'>
                    {props.t('buyPoints', 'store')}
                  </h3>
                  <p className='text-xs sm:text-sm text-muted-foreground'>
                    {props.t('purchasePointsPackages', 'store')}
                  </p>
                </div>
              </div>
              <ArrowRight className='w-4 h-4 sm:w-5 sm:h-5 text-yellow-400' />
            </div>
          </CardContent>
        </Card>
      </Link>

      <Link href='/store/subscription'>
        <Card className='hover:bg-muted/50 transition-colors cursor-pointer border-purple-500/30 bg-purple-500/5'>
          <CardContent className='p-4 sm:p-6'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center space-x-3'>
                <div className='w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center'>
                  <Crown className='w-4 h-4 sm:w-5 sm:h-5 text-white' />
                </div>
                <div>
                  <h3 className='text-base sm:text-lg font-bold text-purple-400'>
                    {props.t('premiumPlans', 'store')}
                  </h3>
                  <p className='text-xs sm:text-sm text-muted-foreground'>
                    {props.t('subscribeForUnlimitedAccess', 'store')}
                  </p>
                </div>
              </div>
              <ArrowRight className='w-4 h-4 sm:w-5 sm:h-5 text-purple-400' />
            </div>
          </CardContent>
        </Card>
      </Link>
    </div>
  );
}
