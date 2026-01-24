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
      <Card className='relative overflow-hidden bg-gradient-to-br from-slate-800/90 via-slate-900/80 to-slate-800/90 border-2 border-slate-700/60 backdrop-blur-md shadow-xl'>
        <div className='absolute inset-0 bg-gradient-to-br from-yellow-500/15 via-orange-500/10 to-transparent' />
        <div className='absolute top-0 right-0 w-72 h-72 bg-yellow-400/15 rounded-full blur-3xl' />
        <div className='absolute bottom-0 left-0 w-48 h-48 bg-orange-400/10 rounded-full blur-2xl' />

        <CardContent className='p-6 relative z-10'>
          <div className='flex items-center justify-between gap-4'>
            <div className='flex items-center gap-4 flex-1'>
              <motion.div
                animate={{
                  rotate: [0, 5, -5, 0],
                  scale: [1, 1.08, 1],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className='p-4 rounded-2xl bg-gradient-to-br from-yellow-500/40 via-orange-500/35 to-yellow-500/40 border-2 border-yellow-400/50 shadow-xl shadow-yellow-500/30'
              >
                <Coins className='w-8 h-8 text-yellow-200' />
              </motion.div>
              <div>
                <div className='flex items-baseline gap-2 mb-1.5'>
                  <motion.h3
                    key={props.userPoints.points}
                    initial={{ scale: 1.3, color: '#fbbf24' }}
                    animate={{ scale: 1, color: '#fcd34d' }}
                    className='text-4xl font-black bg-gradient-to-r from-yellow-200 to-orange-200 bg-clip-text text-transparent'
                  >
                    {props.userPoints.points.toLocaleString()}
                  </motion.h3>
                  <motion.div
                    animate={{ y: [-2, 2, -2] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <TrendingUp className='w-5 h-5 text-yellow-300' />
                  </motion.div>
                </div>
                <p className='text-sm text-slate-200 font-bold uppercase tracking-wide'>
                  {props.t('yourPoints', 'store')}
                </p>
              </div>
            </div>
            {props.userPoints.hasActiveSubscription && (
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 200 }}
              >
                <Badge className='bg-gradient-to-r from-green-500/30 to-emerald-500/30 text-green-200 border-2 border-green-400/50 px-4 py-2 text-sm font-black shadow-lg shadow-green-500/20'>
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className='mr-1.5'
                  >
                    <Crown className='w-4 h-4' />
                  </motion.div>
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
