'use client';
import { Card, CardContent } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { Coins, Crown } from 'lucide-react';
import Link from 'next/link';

export function QuickActions(props: {
  t: (key: string, scope?: string) => string;
}) {
  return (
    <div className='grid grid-cols-2 gap-2 mb-4'>
      <Link href='/store/points'>
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Card className='bg-yellow-500/10 border border-yellow-500/30 hover:bg-yellow-500/15 transition-colors cursor-pointer'>
            <CardContent className='p-3'>
              <div className='flex items-center gap-2 mb-1.5'>
                <div className='p-1.5 rounded-lg bg-gradient-to-br from-yellow-500/30 to-orange-500/30'>
                  <Coins className='w-4 h-4 text-yellow-300' />
                </div>
                <h3 className='text-sm font-bold text-yellow-300'>
                  {props.t('buyPoints', 'store')}
                </h3>
              </div>
              <p className='text-xs text-slate-400'>
                {props.t('purchasePointsPackages', 'store')}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </Link>

      <Link href='/store/subscription'>
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Card className='bg-purple-500/10 border border-purple-500/30 hover:bg-purple-500/15 transition-colors cursor-pointer'>
            <CardContent className='p-3'>
              <div className='flex items-center gap-2 mb-1.5'>
                <div className='p-1.5 rounded-lg bg-gradient-to-br from-purple-500/30 to-pink-500/30'>
                  <Crown className='w-4 h-4 text-purple-300' />
                </div>
                <h3 className='text-sm font-bold text-purple-300'>
                  {props.t('premiumPlans', 'store')}
                </h3>
              </div>
              <p className='text-xs text-slate-400'>
                {props.t('subscribeForUnlimitedAccess', 'store')}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </Link>
    </div>
  );
}
