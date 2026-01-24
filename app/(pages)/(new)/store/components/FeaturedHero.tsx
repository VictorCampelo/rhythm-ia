'use client';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { Crown, Sparkles, TrendingUp } from 'lucide-react';
import { StoreItem } from './UserPoints';

interface FeaturedHeroProps {
  featuredItems: StoreItem[];
  onPurchase: (item: StoreItem) => void;
  t: (key: string, scope?: string) => string;
  userPoints: { points: number; premiumFeatures: string[] };
}

export function FeaturedHero({
  featuredItems,
  onPurchase,
  t,
  userPoints,
}: FeaturedHeroProps) {
  const featured = featuredItems[0];
  if (!featured) return null;

  const hasItem = userPoints.premiumFeatures.includes(featured.id);
  const canAfford = userPoints.points >= featured.cost;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className='relative overflow-hidden rounded-2xl mb-6'
    >
      <div className='absolute inset-0 bg-gradient-to-br from-purple-600/20 via-pink-600/20 to-orange-600/20' />
      <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />

      <div className='relative p-8 md:p-12'>
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className='flex flex-col md:flex-row items-center gap-8'
        >
          <div className='flex-1 space-y-4'>
            <div className='flex items-center gap-2'>
              <div className='px-3 py-1 rounded-full bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/30'>
                <div className='flex items-center gap-1.5'>
                  <Sparkles className='w-3.5 h-3.5 text-yellow-400' />
                  <span className='text-xs font-bold text-yellow-300 uppercase tracking-wider'>
                    {t('featured', 'store')}
                  </span>
                </div>
              </div>
              <div className='px-3 py-1 rounded-full bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30'>
                <div className='flex items-center gap-1.5'>
                  <TrendingUp className='w-3.5 h-3.5 text-purple-400' />
                  <span className='text-xs font-bold text-purple-300 uppercase tracking-wider'>
                    {t('popular', 'store')}
                  </span>
                </div>
              </div>
            </div>

            <h2 className='text-4xl md:text-5xl font-black bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent'>
              {t(`storeItems.${featured.name}.name`, 'store')}
            </h2>

            <p className='text-slate-300 text-lg max-w-2xl'>
              {t(`storeItems.${featured.name}.description`, 'store')}
            </p>

            <div className='flex items-center gap-4 pt-4'>
              {featured.cost > 0 ? (
                <>
                  <div className='flex items-center gap-2 px-4 py-2 rounded-lg bg-yellow-500/10 border border-yellow-500/30'>
                    <Crown className='w-5 h-5 text-yellow-400' />
                    <span className='text-2xl font-black text-yellow-300'>
                      {featured.cost}
                    </span>
                    <span className='text-sm text-yellow-400/70'>
                      {t('points', 'store')}
                    </span>
                  </div>
                  {!hasItem && (
                    <Button
                      size='lg'
                      onClick={() => onPurchase(featured)}
                      disabled={!canAfford}
                      className='bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold px-8'
                    >
                      {canAfford
                        ? t('purchase', 'store')
                        : t('insufficientPoints', 'store')}
                    </Button>
                  )}
                  {hasItem && (
                    <div className='px-6 py-2 rounded-lg bg-green-500/20 border border-green-500/30'>
                      <span className='text-green-300 font-bold'>
                        {t('owned', 'store')}
                      </span>
                    </div>
                  )}
                </>
              ) : (
                <Button
                  size='lg'
                  className='bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold px-8'
                >
                  {t('explore', 'store')}
                </Button>
              )}
            </div>
          </div>

          <motion.div
            animate={{
              y: [0, -10, 0],
              rotate: [0, 5, 0, -5, 0],
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className='relative'
          >
            <div className='w-48 h-48 md:w-64 md:h-64 rounded-3xl bg-gradient-to-br from-purple-500/30 to-pink-500/30 backdrop-blur-xl border border-purple-500/30 flex items-center justify-center'>
              <div className='text-purple-200 scale-150'>{featured.icon}</div>
            </div>
            <div className='absolute -top-4 -right-4 w-24 h-24 bg-yellow-500/20 rounded-full blur-2xl' />
            <div className='absolute -bottom-4 -left-4 w-32 h-32 bg-pink-500/20 rounded-full blur-2xl' />
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}
