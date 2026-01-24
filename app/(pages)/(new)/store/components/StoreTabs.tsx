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
      <div className='overflow-x-auto scrollbar-hide mb-3'>
        <TabsList className='grid w-full grid-cols-6 min-w-[320px] gap-1 p-1 bg-slate-800/40'>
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

      <TabsContent value='all' className='mt-0'>
        <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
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
          <TabsContent key={category} value={category} className='mt-0'>
            <div className='mb-3'>
              <h2 className='text-base font-bold mb-1 capitalize text-white'>
                {category.replace('_', ' ')}
              </h2>
              <p className='text-xs text-slate-400'>
                {props
                  .t('unlockFeatures', 'store')
                  .replace(
                    '{category}',
                    props.t(`categories.${category}`, 'store')
                  )}
              </p>
            </div>
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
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
