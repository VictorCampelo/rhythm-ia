'use client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { motion } from 'framer-motion';
import {
  Coins,
  Crown,
  ExternalLink,
  Loader2,
  ShoppingCart,
  Sparkles,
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

function ExploreButton({
  link,
  t,
}: {
  link: string;
  t: (key: string, scope?: string) => string;
}) {
  return (
    <Link href={link} className='w-full'>
      <Button size='sm' className='w-full text-xs sm:text-sm'>
        <ExternalLink className='w-3 h-3 sm:w-4 sm:h-4 mr-1' />
        {t('explore', 'store')}
      </Button>
    </Link>
  );
}

function OwnedBadge({
  link,
  t,
}: {
  link?: string;
  t: (key: string, scope?: string) => string;
}) {
  return (
    <div className='w-full space-y-2'>
      <Badge className='bg-green-500/20 text-green-400 border-green-500/30 w-full justify-center text-xs'>
        <Crown className='w-3 h-3 mr-1' />
        {t('owned', 'store')}
      </Badge>
      {link && (
        <Link href={link} className='w-full'>
          <Button
            size='sm'
            variant='outline'
            className='w-full text-xs sm:text-sm'
          >
            <ExternalLink className='w-3 h-3 sm:w-4 sm:h-4 mr-1' />
            {t('viewDetails', 'store')}
          </Button>
        </Link>
      )}
    </div>
  );
}

function ComingSoonBadge({
  t,
}: {
  t: (key: string, scope?: string) => string;
}) {
  return (
    <Badge
      variant='outline'
      className='text-muted-foreground w-full justify-center text-xs'
    >
      {t('comingSoon', 'store')}
    </Badge>
  );
}

function PurchaseButton({
  item,
  onPurchase,
  purchasing,
  canAfford,
  t,
}: {
  item: StoreItem;
  onPurchase: (item: StoreItem) => void;
  purchasing: boolean;
  canAfford: boolean;
  t: (key: string, scope?: string) => string;
}) {
  const getButtonContent = () => {
    if (purchasing) {
      return (
        <>
          <Loader2 className='w-3 h-3 sm:w-4 sm:h-4 mr-1 animate-spin' />
          {t('processing', 'store')}
        </>
      );
    }
    if (!canAfford) {
      return t('insufficientPoints', 'store');
    }
    return (
      <>
        <ShoppingCart className='w-3 h-3 sm:w-4 sm:h-4 mr-1' />
        {t('purchase', 'store')}
      </>
    );
  };

  return (
    <Button
      size='sm'
      onClick={() => onPurchase(item)}
      disabled={purchasing || !canAfford}
      className='w-full text-xs sm:text-sm'
    >
      {getButtonContent()}
    </Button>
  );
}

function ActionSection({
  item,
  hasItem,
  isAvailable,
  onPurchase,
  purchasing,
  canAfford,
  t,
}: {
  item: StoreItem;
  hasItem: boolean;
  isAvailable: boolean;
  onPurchase: (item: StoreItem) => void;
  purchasing: boolean;
  canAfford: boolean;
  t: (key: string, scope?: string) => string;
}) {
  if (item.link && item.cost === 0) {
    return <ExploreButton link={item.link} t={t} />;
  }
  if (hasItem) {
    return <OwnedBadge link={item.link} t={t} />;
  }
  if (!isAvailable) {
    return <ComingSoonBadge t={t} />;
  }
  return (
    <PurchaseButton
      item={item}
      onPurchase={onPurchase}
      purchasing={purchasing}
      canAfford={canAfford}
      t={t}
    />
  );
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ duration: 0.3 }}
      className='h-full'
    >
      <Card className='group relative overflow-hidden h-full flex flex-col bg-gradient-to-br from-slate-800/80 via-slate-900/70 to-slate-800/80 border-2 border-slate-700/60 hover:border-purple-400/70 hover:shadow-2xl hover:shadow-purple-500/20 transition-all duration-300 backdrop-blur-md'>
        <div className='absolute inset-0 bg-gradient-to-br from-purple-600/0 via-pink-600/0 to-orange-600/0 group-hover:from-purple-500/15 group-hover:via-pink-500/15 group-hover:to-orange-500/15 transition-all duration-500' />
        <div className='absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500'>
          <div className='absolute top-0 right-0 w-40 h-40 bg-purple-400/25 rounded-full blur-3xl' />
          <div className='absolute bottom-0 left-0 w-40 h-40 bg-pink-400/25 rounded-full blur-3xl' />
        </div>

        <CardHeader className='pb-3 relative z-10'>
          <div className='flex items-start justify-between gap-3'>
            <div className='flex items-start gap-3 flex-1 min-w-0'>
              <motion.div
                whileHover={{ rotate: [0, -10, 10, -10, 0], scale: 1.15 }}
                transition={{ duration: 0.5 }}
                className='p-3 bg-gradient-to-br from-purple-500/40 via-pink-500/35 to-orange-500/40 rounded-xl border-2 border-purple-400/50 group-hover:border-purple-300/70 group-hover:shadow-lg group-hover:shadow-purple-400/30 transition-all shrink-0'
              >
                <div className='text-purple-100 group-hover:text-white transition-colors'>
                  {item.icon}
                </div>
              </motion.div>
              <div className='min-w-0 flex-1'>
                <CardTitle className='text-base font-bold text-white mb-1.5 group-hover:bg-gradient-to-r group-hover:from-purple-200 group-hover:to-pink-200 group-hover:bg-clip-text group-hover:text-transparent transition-all'>
                  {t(`storeItems.${item.name}.name`, 'store')}
                </CardTitle>
                {item.badge && (
                  <Badge
                    className={`text-[10px] font-bold ${getBadgeColor(item.category)}`}
                  >
                    {t(`categories.${item.category}`, 'store')}
                  </Badge>
                )}
              </div>
            </div>
            {hasItem && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className='shrink-0'
              >
                <div className='p-2 rounded-full bg-green-500/20 border border-green-500/40'>
                  <Crown className='w-4 h-4 text-green-400' />
                </div>
              </motion.div>
            )}
          </div>
        </CardHeader>

        <CardContent className='pt-0 flex flex-col flex-1 relative z-10'>
          <p className='text-sm text-slate-300 mb-4 line-clamp-3 group-hover:text-slate-100 transition-colors leading-relaxed'>
            {t(`storeItems.${item.name}.description`, 'store')}
          </p>

          {item.cost > 0 && (
            <div className='mb-4'>
              <div className='inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-yellow-500/20 via-orange-500/15 to-yellow-500/20 border-2 border-yellow-400/40 group-hover:border-yellow-300/60 group-hover:shadow-lg group-hover:shadow-yellow-400/20 transition-all'>
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Coins className='w-5 h-5 text-yellow-300' />
                </motion.div>
                <span className='font-black text-yellow-200 text-xl'>
                  {item.cost.toLocaleString()}
                </span>
                <span className='text-xs text-yellow-300/80 font-semibold'>
                  {t('points', 'store')}
                </span>
              </div>
            </div>
          )}

          <div className='mt-auto'>
            <ActionSection
              item={item}
              hasItem={hasItem}
              isAvailable={isAvailable}
              onPurchase={onPurchase}
              purchasing={purchasing}
              canAfford={canAfford}
              t={t}
            />
          </div>

          {item.availableDate && !isAvailable && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className='text-xs text-slate-400 mt-3 text-center'
            >
              {t('availableOn', 'store').replace('{date}', item.availableDate)}
            </motion.p>
          )}
        </CardContent>

        {!hasItem && canAfford && isAvailable && (
          <motion.div
            className='absolute top-2 right-2 z-20'
            animate={{
              scale: [1, 1.2, 1],
              rotate: [0, 5, -5, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <Sparkles className='w-4 h-4 text-yellow-400' />
          </motion.div>
        )}
      </Card>
    </motion.div>
  );
}
