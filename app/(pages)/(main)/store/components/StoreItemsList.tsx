import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Loader2,
  ShoppingCart,
  ExternalLink,
  CheckCircle,
  Coins,
} from 'lucide-react';
import { useIntl } from '@/providers/IntlProvider';
import { StoreItem } from './types';

interface StoreItemsListProps {
  items: StoreItem[];
  userPoints: number;
  purchasing: string | null;
  onPurchase: (item: StoreItem) => void;
  ownedFeatures: string[];
}

export function StoreItemsList({
  items,
  userPoints,
  purchasing,
  onPurchase,
  ownedFeatures,
}: StoreItemsListProps) {
  const { t } = useIntl();

  const getBadgeColor = (category: string) => {
    switch (category) {
      case 'gameplay':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'cosmetic':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'exclusive':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'early_access':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'creator':
        return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      default:
        return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
    }
  };

  return (
    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
      {items.map(item => {
        const isOwned = ownedFeatures.includes(item.id);
        const canAfford = userPoints >= item.cost;
        const isAvailable = item.available !== false;

        return (
          <Card
            key={item.id}
            className='bg-slate-800/50 border-slate-700/50 hover:bg-slate-800/70 transition-colors'
          >
            <CardContent className='p-4'>
              <div className='flex items-start gap-3'>
                <div className='p-2 rounded-lg bg-slate-700/50'>
                  {item.icon}
                </div>
                <div className='flex-1 min-w-0'>
                  <div className='flex items-start justify-between gap-2'>
                    <h3 className='font-semibold text-white truncate'>
                      {t(`storeItems.${item.name}.name`, 'store')}
                    </h3>
                    {item.badge && (
                      <Badge
                        className={`${getBadgeColor(item.category)} text-xs`}
                      >
                        {t(`categories.${item.badge}`, 'store')}
                      </Badge>
                    )}
                  </div>
                  <p className='text-sm text-muted-foreground mt-1 mb-2'>
                    {t(`storeItems.${item.description}.desc`, 'store')}
                  </p>
                  <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-1'>
                      <Coins className='w-4 h-4 text-yellow-400' />
                      <span className='font-medium text-yellow-400'>
                        {item.cost}
                      </span>
                    </div>
                    {isOwned ? (
                      <div className='flex items-center gap-1 text-green-400'>
                        <CheckCircle className='w-4 h-4' />
                        <span className='text-xs'>{t('owned', 'store')}</span>
                      </div>
                    ) : (
                      <div className='flex gap-1'>
                        {!isAvailable && (
                          <span className='text-xs text-red-400'>
                            {t('unavailable', 'store')}
                          </span>
                        )}
                        {item.link ? (
                          <Button
                            asChild
                            size='sm'
                            variant='outline'
                            className='text-xs'
                          >
                            <a href={item.link}>
                              {t('viewDetails', 'store')}
                              <ExternalLink className='w-3 h-3 ml-1' />
                            </a>
                          </Button>
                        ) : (
                          <Button
                            size='sm'
                            variant='outline'
                            className='text-xs'
                            onClick={() => onPurchase(item)}
                            disabled={
                              isOwned ||
                              !canAfford ||
                              !isAvailable ||
                              purchasing === item.id
                            }
                          >
                            {purchasing === item.id ? (
                              <Loader2 className='w-4 h-4 animate-spin' />
                            ) : (
                              <>
                                {t('purchase', 'store')}
                                <ShoppingCart className='w-3 h-3 ml-1' />
                              </>
                            )}
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
