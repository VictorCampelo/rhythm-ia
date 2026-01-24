'use client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Coins,
  Crown,
  ExternalLink,
  Loader2,
  ShoppingCart,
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
    <Card className='relative overflow-hidden h-full flex flex-col bg-slate-800/40 border border-slate-700/50 hover:border-yellow-500/30 transition-all'>
      <CardHeader className='pb-2'>
        <div className='flex items-start justify-between'>
          <div className='flex items-center space-x-2.5'>
            <div className='p-2 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-lg border border-purple-500/30'>
              {item.icon}
            </div>
            <div className='min-w-0 flex-1'>
              <CardTitle className='text-sm font-bold truncate text-white'>
                {t(`storeItems.${item.name}.name`, 'store')}
              </CardTitle>
              {item.badge && (
                <Badge
                  className={`mt-1 text-[10px] ${getBadgeColor(item.category)}`}
                >
                  {t(`categories.${item.category}`, 'store')}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className='pt-0 flex flex-col flex-1'>
        <p className='text-xs text-slate-400 mb-2.5 line-clamp-2'>
          {t(`storeItems.${item.name}.description`, 'store')}
        </p>

        {item.cost > 0 && (
          <div className='flex items-center justify-between mb-2.5'>
            <div className='flex items-center space-x-1.5'>
              <Coins className='w-3.5 h-3.5 text-yellow-400' />
              <span className='font-bold text-yellow-400 text-sm'>
                {item.cost}
              </span>
            </div>
          </div>
        )}

        <div className='flex items-center justify-center mt-auto'>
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
          <p className='text-xs text-muted-foreground mt-2 text-center'>
            {t('availableOn', 'store').replace('{date}', item.availableDate)}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
