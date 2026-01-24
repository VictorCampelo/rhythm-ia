'use client';
import { Card, CardContent } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { ArrowRight, Coins, Crown } from 'lucide-react';
import Link from 'next/link';

export function QuickActions(props: {
  t: (key: string, scope?: string) => string;
}) {
  return (
    <div className='grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6'>
      <Link href='/store/points'>
        <motion.div
          whileHover={{ scale: 1.03, y: -4 }}
          whileTap={{ scale: 0.98 }}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className='group relative overflow-hidden bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/30 hover:border-yellow-400/50 transition-all cursor-pointer h-full'>
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-600/0 to-orange-600/0 group-hover:from-yellow-600/20 group-hover:to-orange-600/20 transition-all duration-300" />
            <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/10 rounded-full blur-2xl group-hover:bg-yellow-500/20 transition-all" />

            <CardContent className='p-4 relative z-10'>
              <div className='flex items-start justify-between mb-2'>
                <motion.div
                  whileHover={{ rotate: [0, -10, 10, 0] }}
                  className='p-2 rounded-xl bg-gradient-to-br from-yellow-500/30 to-orange-500/30 border border-yellow-500/40'
                >
                  <Coins className='w-5 h-5 text-yellow-300' />
                </motion.div>
                <motion.div
                  initial={{ x: -5, opacity: 0 }}
                  whileHover={{ x: 0, opacity: 1 }}
                >
                  <ArrowRight className='w-5 h-5 text-yellow-400' />
                </motion.div>
              </div>
              <h3 className='text-base font-bold text-yellow-300 mb-1 group-hover:text-yellow-200 transition-colors'>
                {props.t('buyPoints', 'store')}
              </h3>
              <p className='text-xs text-slate-300 group-hover:text-slate-200 transition-colors'>
                {props.t('purchasePointsPackages', 'store')}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </Link>

      <Link href='/store/subscription'>
        <motion.div
          whileHover={{ scale: 1.03, y: -4 }}
          whileTap={{ scale: 0.98 }}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className='group relative overflow-hidden bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/30 hover:border-purple-400/50 transition-all cursor-pointer h-full'>
            <div className="absolute inset-0 bg-gradient-to-br from-purple-600/0 to-pink-600/0 group-hover:from-purple-600/20 group-hover:to-pink-600/20 transition-all duration-300" />
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl group-hover:bg-purple-500/20 transition-all" />

            <CardContent className='p-4 relative z-10'>
              <div className='flex items-start justify-between mb-2'>
                <motion.div
                  whileHover={{ rotate: [0, -10, 10, 0] }}
                  className='p-2 rounded-xl bg-gradient-to-br from-purple-500/30 to-pink-500/30 border border-purple-500/40'
                >
                  <Crown className='w-5 h-5 text-purple-300' />
                </motion.div>
                <motion.div
                  initial={{ x: -5, opacity: 0 }}
                  whileHover={{ x: 0, opacity: 1 }}
                >
                  <ArrowRight className='w-5 h-5 text-purple-400' />
                </motion.div>
              </div>
              <h3 className='text-base font-bold text-purple-300 mb-1 group-hover:text-purple-200 transition-colors'>
                {props.t('premiumPlans', 'store')}
              </h3>
              <p className='text-xs text-slate-300 group-hover:text-slate-200 transition-colors'>
                {props.t('subscribeForUnlimitedAccess', 'store')}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </Link>
    </div>
  );
}
