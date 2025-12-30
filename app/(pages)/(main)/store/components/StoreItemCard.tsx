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
}
export function StoreItemCard({
  item,
  userPoints,
  onPurchase,
  purchasing,
  getBadgeColor,
  t,
}: StoreItemCardProps & { t: any }) {
  const hasItem = userPoints.premiumFeatures.includes(item.id);
  const canAfford = userPoints.points >= item.cost;
  const isAvailable = item.available !== false;

  return (
    <Card className='relative overflow-hidden'>
      <CardHeader className='pb-3'>
        <div className='flex items-start justify-between'>
          <div className='flex items-center space-x-3'>
            <div className='p-2 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-lg'>
              {item.icon}
            </div>
            <div className='min-w-0 flex-1'>
              <CardTitle className='text-base sm:text-lg truncate'>
                {t(`storeItems.${item.name}.name`, 'store')}
              </CardTitle>
              {item.badge && (
                <Badge
                  className={`mt-1 text-xs ${getBadgeColor(item.category)}`}
                >
                  {t(`categories.${item.category}`, 'store')}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className='pt-0'>
        <p className='text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4 line-clamp-2'>
          {t(`storeItems.${item.name}.description`, 'store')}
        </p>

        {/* Show points cost for regular items */}
        {item.cost > 0 && (
          <div className='flex items-center justify-between mb-3 sm:mb-4'>
            <div className='flex items-center space-x-2'>
              <Coins className='w-4 h-4 text-yellow-400' />
              <span className='font-bold text-yellow-400 text-sm sm:text-base'>
                {item.cost}
              </span>
            </div>
          </div>
        )}

        <div className='flex items-center justify-center'>
          {item.link && item.cost === 0 ? (
            <Link href={item.link} className='w-full'>
              <Button size='sm' className='w-full text-xs sm:text-sm'>
                <ExternalLink className='w-3 h-3 sm:w-4 sm:h-4 mr-1' />
                {t('explore', 'store')}
              </Button>
            </Link>
          ) : hasItem ? (
            <div className='w-full space-y-2'>
              <Badge className='bg-green-500/20 text-green-400 border-green-500/30 w-full justify-center text-xs'>
                <Crown className='w-3 h-3 mr-1' />
                {t('owned', 'store')}
              </Badge>
              {item.link && (
                <Link href={item.link} className='w-full'>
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
          ) : !isAvailable ? (
            <Badge
              variant='outline'
              className='text-muted-foreground w-full justify-center text-xs'
            >
              {t('comingSoon', 'store')}
            </Badge>
          ) : (
            <Button
              size='sm'
              onClick={() => onPurchase(item)}
              disabled={purchasing || !canAfford}
              className='w-full text-xs sm:text-sm'
            >
              {purchasing ? (
                <>
                  <Loader2 className='w-3 h-3 sm:w-4 sm:h-4 mr-1 animate-spin' />
                  {t('processing', 'store')}
                </>
              ) : !canAfford ? (
                t('insufficientPoints', 'store')
              ) : (
                <>
                  <ShoppingCart className='w-3 h-3 sm:w-4 sm:h-4 mr-1' />
                  {t('purchase', 'store')}
                </>
              )}
            </Button>
          )}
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
