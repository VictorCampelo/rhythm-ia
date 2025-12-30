'use client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StoreItemCard } from './StoreItemCard';
import { StoreItem, UserPoints, storeItems } from './UserPoints';

export function StoreTabs(props: {
  t: (key: string, scope?: string) => string;
  userPoints: UserPoints;
  purchasing: string | null;
  purchaseItem: (item: StoreItem) => void;
  getBadgeColor: (category: string) => string;
}) {
  return (
    <Tabs defaultValue='all' className='w-full'>
      <div className='overflow-x-auto scrollbar-hide'>
        <TabsList className='grid w-full grid-cols-6 min-w-[320px] gap-1 p-1'>
          <TabsTrigger value='all' className='text-xs px-2 py-1.5 min-w-0'>
            {props.t('all', 'store')}
          </TabsTrigger>
          <TabsTrigger value='gameplay' className='text-xs px-2 py-1.5 min-w-0'>
            {props.t('game', 'store')}
          </TabsTrigger>
          <TabsTrigger value='cosmetic' className='text-xs px-2 py-1.5 min-w-0'>
            {props.t('cosmetic', 'store')}
          </TabsTrigger>
          <TabsTrigger
            value='exclusive'
            className='text-xs px-2 py-1.5 min-w-0'
          >
            {props.t('exclusive', 'store')}
          </TabsTrigger>
          <TabsTrigger
            value='early_access'
            className='text-xs px-2 py-1.5 min-w-0'
          >
            {props.t('early', 'store')}
          </TabsTrigger>
          <TabsTrigger value='creator' className='text-xs px-2 py-1.5 min-w-0'>
            {props.t('creator', 'store')}
          </TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value='all' className='mt-4 sm:mt-6'>
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6'>
          {storeItems.map(item => (
            <StoreItemCard
              key={item.id}
              item={item}
              userPoints={props.userPoints}
              onPurchase={props.purchaseItem}
              purchasing={props.purchasing === item.id}
              getBadgeColor={props.getBadgeColor}
              t={props.t}
            />
          ))}
        </div>
      </TabsContent>

      {['gameplay', 'cosmetic', 'exclusive', 'early_access', 'creator'].map(
        category => (
          <TabsContent key={category} value={category} className='mt-4 sm:mt-6'>
            <div className='mb-4 sm:mb-6'>
              <h2 className='text-lg sm:text-xl lg:text-2xl font-bold mb-2 capitalize'>
                {category.replace('_', ' ')}
              </h2>
              <p className='text-sm text-muted-foreground'>
                {props
                  .t('unlockFeatures', 'store')
                  .replace(
                    '{category}',
                    props.t(`categories.${category}`, 'store')
                  )}
              </p>
            </div>
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6'>
              {storeItems
                .filter(item => item.category === category)
                .map(item => (
                  <StoreItemCard
                    key={item.id}
                    item={item}
                    userPoints={props.userPoints}
                    onPurchase={props.purchaseItem}
                    purchasing={props.purchasing === item.id}
                    getBadgeColor={props.getBadgeColor}
                    t={props.t}
                  />
                ))}
            </div>
          </TabsContent>
        )
      )}
    </Tabs>
  );
}
