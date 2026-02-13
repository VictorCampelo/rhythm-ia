import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Coins,
  ExternalLink,
  Loader2,
  ShoppingCart,
  Sparkles,
  Timer,
} from 'lucide-react';
import Link from 'next/link';
import { StoreItem, UserPoints } from './UserPoints';

interface StoreItemCardProps {
  item: StoreItem;
  userPoints: UserPoints;
  onPurchase: (item: StoreItem) => void;
  purchasing: boolean;
  getBadgeColor: (category: string) => string;
  t: (key: string, scope?: string) => string;
}

export function StoreItemCard({
  item,
  userPoints,
  onPurchase,
  purchasing,
  getBadgeColor,
  t,
}: StoreItemCardProps) {
  const hasItem = userPoints.premiumFeatures.includes(item.id);
  const canAfford = userPoints.points >= item.cost;
  const isAvailable = item.available !== false;

  // Button Content Helper
  const getButtonContent = () => {
    if (purchasing) return <Loader2 className='w-4 h-4 animate-spin' />;
    return (
      <>
        <ShoppingCart className='w-3.5 h-3.5 mr-2' />
        {t('purchase', 'store')}
      </>
    );
  };

  // Button Styles Helper
  const getButtonStyles = () => {
    if (canAfford) {
      return 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 border-t border-white/20 shadow-purple-500/20 active:scale-95';
    }
    return 'bg-white/5 border border-white/10 text-slate-600';
  };

  return (
    <motion.div
      whileHover={{ y: -5 }}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className='group h-full'
    >
      <Card className='relative h-full overflow-hidden bg-slate-900/40 border-white/5 backdrop-blur-xl flex flex-col group-hover:bg-slate-900/60 group-hover:border-white/10 transition-all duration-300 shadow-2xl shadow-black/20'>
        {/* Animated Background Pulse for Special Items */}
        {item.category === 'exclusive' && (
          <div className='absolute inset-0 bg-yellow-500/5 opacity-0 group-hover:opacity-100 transition-opacity animate-pulse pointer-events-none' />
        )}

        <div className='relative p-5 space-y-4 flex flex-col flex-1'>
          {/* Header Area */}
          <div className='flex items-start justify-between gap-4'>
            <div className='flex-1 min-w-0 space-y-1'>
              <div className='flex items-center gap-2'>
                {item.category === 'exclusive' && (
                  <Sparkles className='w-3 h-3 text-yellow-500 animate-spin-slow' />
                )}
                <span
                  className={`text-[10px] font-black uppercase tracking-widest ${getBadgeColor(item.category)} px-2 py-0.5 rounded-md border inline-block`}
                >
                  {t(`categories.${item.category}`, 'store')}
                </span>
              </div>
              <h3 className='text-lg font-black text-white uppercase tracking-tighter leading-tight truncate group-hover:text-purple-400 transition-colors'>
                {t(`storeItems.${item.name}.name`, 'store')}
              </h3>
            </div>

            <div className='shrink-0 w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center p-2.5 group-hover:rotate-12 transition-transform shadow-inner'>
              <div className='text-purple-400'>{item.icon}</div>
            </div>
          </div>

          {/* Description */}
          <p className='text-xs font-bold text-slate-500 line-clamp-2 leading-relaxed'>
            {t(`storeItems.${item.name}.description`, 'store')}
          </p>

          {/* Pricing Section */}
          <div className='flex items-center justify-between pt-2'>
            <div className='flex items-center gap-2'>
              <div className='p-1.5 rounded-lg bg-yellow-500/10 border border-yellow-500/20'>
                <Coins className='w-3 h-3 text-yellow-500' />
              </div>
              <div className='flex flex-col'>
                <span
                  className={`text-sm font-black tabular-nums ${canAfford || hasItem ? 'text-white' : 'text-red-400'}`}
                >
                  {item.cost.toLocaleString()}
                </span>
                <span className='text-[8px] font-black text-slate-500 uppercase tracking-widest'>
                  PTS
                </span>
              </div>
            </div>

            {hasItem && (
              <div className='flex items-center gap-1.5 text-emerald-400'>
                <CheckCircle2 className='w-3.5 h-3.5' />
                <span className='text-[10px] font-black uppercase tracking-widest'>
                  {t('owned', 'store')}
                </span>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className='mt-auto pt-4'>
            {item.isComingSoon ? (
              <Button
                disabled
                className='w-full h-11 rounded-xl bg-white/5 border border-white/10 text-slate-500 text-xs font-black uppercase tracking-widest'
              >
                EM BREVE
              </Button>
            ) : item.isConsumable ? (
              userPoints.hasActiveSubscription ? (
                <Button
                  disabled
                  className='w-full h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-black uppercase tracking-widest opacity-100 cursor-default'
                >
                  INCLUSO PREMIUM
                </Button>
              ) : (
                <div className='space-y-2'>
                  <Button
                    onClick={() => onPurchase(item)}
                    disabled={purchasing || !canAfford}
                    className={`w-full h-11 rounded-xl text-xs font-black uppercase tracking-widest shadow-xl transition-all ${getButtonStyles()}`}
                  >
                    {getButtonContent()} (+1)
                  </Button>
                  <p className='text-[10px] text-center font-bold text-slate-500 uppercase tracking-wider'>
                    Seus créditos:{' '}
                    {userPoints.consumableBalances?.[item.id] || 0}
                  </p>
                </div>
              )
            ) : hasItem ? (
              item.link ? (
                <Link href={item.link} className='w-full'>
                  <Button
                    variant='outline'
                    className='w-full h-11 rounded-xl bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20 text-xs font-black uppercase tracking-widest group/btn'
                  >
                    <ExternalLink className='w-3.5 h-3.5 mr-2 group-hover/btn:scale-110 transition-transform' />
                    {t('viewDetails', 'store')}
                  </Button>
                </Link>
              ) : (
                <Button
                  disabled
                  className='w-full h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-black uppercase tracking-widest opacity-100 cursor-default'
                >
                  {t('owned', 'store')}
                </Button>
              )
            ) : !isAvailable ? (
              <Button
                disabled
                className='w-full h-11 rounded-xl bg-white/5 border border-white/10 text-slate-600 text-xs font-black uppercase tracking-widest'
              >
                {t('comingSoon', 'store')}
              </Button>
            ) : (
              <Button
                onClick={() => onPurchase(item)}
                disabled={purchasing || !canAfford}
                className={`w-full h-11 rounded-xl text-xs font-black uppercase tracking-widest shadow-xl transition-all ${getButtonStyles()}`}
              >
                {getButtonContent()}
              </Button>
            )}
          </div>
        </div>

        {/* Available Date Overlay */}
        {item.availableDate && !isAvailable && (
          <div className='absolute inset-0 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-6 text-center'>
            <div className='space-y-2'>
              <Timer className='w-6 h-6 text-slate-500 mx-auto' />
              <p className='text-[10px] font-black text-slate-500 uppercase tracking-widest'>
                {t('availableOn', 'store').replace(
                  '{date}',
                  item.availableDate
                )}
              </p>
            </div>
          </div>
        )}
      </Card>
    </motion.div>
  );
}
