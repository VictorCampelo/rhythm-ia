'use client';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { Coins, Crown, TrendingUp } from 'lucide-react';
import { UserPoints } from './UserPoints';

export function UserPremiumCardDetails(props: {
  t: (key: string, scope?: string) => string;
  userPoints: UserPoints;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Card className='relative overflow-hidden bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 backdrop-blur-sm'>
        <div className="absolute inset-0 bg-gradient-to-br from-yellow-600/10 via-orange-600/5 to-transparent" />
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500/10 rounded-full blur-3xl" />

        <CardContent className='p-5 relative z-10'>
          <div className='flex items-center justify-between gap-4'>
            <div className='flex items-center gap-4 flex-1'>
              <motion.div
                animate={{
                  rotate: [0, 5, -5, 0],
                  scale: [1, 1.05, 1]
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className='p-3 rounded-xl bg-gradient-to-br from-yellow-500/30 to-orange-500/30 border border-yellow-500/40 shadow-lg shadow-yellow-500/20'
              >
                <Coins className='w-7 h-7 text-yellow-300' />
              </motion.div>
              <div>
                <div className='flex items-baseline gap-2 mb-1'>
                  <motion.h3
                    key={props.userPoints.points}
                    initial={{ scale: 1.2, color: '#fbbf24' }}
                    animate={{ scale: 1, color: '#fcd34d' }}
                    className='text-3xl font-black text-yellow-300'
                  >
                    {props.userPoints.points.toLocaleString()}
                  </motion.h3>
                  <TrendingUp className='w-4 h-4 text-yellow-400/70' />
                </div>
                <p className='text-sm text-slate-300 font-medium'>
                  {props.t('yourPoints', 'store')}
                </p>
              </div>
            </div>
            {props.userPoints.hasActiveSubscription && (
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 200 }}
              >
                <Badge className='bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-300 border-green-500/40 px-3 py-1.5 text-sm font-bold'>
                  <Crown className='w-4 h-4 mr-1.5' />
                  {props.t('premiumActive', 'store')}
                </Badge>
              </motion.div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
