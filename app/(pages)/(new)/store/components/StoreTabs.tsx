'use client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { motion } from 'framer-motion';
import { FeaturedHero } from './FeaturedHero';
import { StoreItemCard } from './StoreItemCard';
import { StoreItem, UserPoints, storeItems } from './UserPoints';

export function StoreTabs(props: {
  t: (key: string, scope?: string) => string;
  userPoints: UserPoints;
  purchasing: string | null;
  purchaseItem: (item: StoreItem) => void;
  getBadgeColor: (category: string) => string;
}) {
  const featuredItems = storeItems.filter(item =>
    ['exclusive_music', 'studio_access', 'early_access'].includes(item.id)
  );

  return (
    <Tabs defaultValue='all' className='w-full'>
      <div className='overflow-x-auto scrollbar-hide mb-8'>
        <TabsList className='inline-flex w-auto min-w-full gap-2 p-2 bg-gradient-to-r from-slate-800/80 via-slate-900/70 to-slate-800/80 backdrop-blur-md border-2 border-slate-700/60 rounded-2xl shadow-xl'>
          <TabsTrigger
            value='all'
            className='text-sm font-bold px-5 py-2.5 rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-purple-500/30 transition-all'
          >
            {props.t('all', 'store')}
          </TabsTrigger>
          <TabsTrigger
            value='gameplay'
            className='text-sm font-bold px-5 py-2.5 rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30 transition-all'
          >
            {props.t('game', 'store')}
          </TabsTrigger>
          <TabsTrigger
            value='cosmetic'
            className='text-sm font-bold px-5 py-2.5 rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-fuchsia-500 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-purple-500/30 transition-all'
          >
            {props.t('cosmetic', 'store')}
          </TabsTrigger>
          <TabsTrigger
            value='exclusive'
            className='text-sm font-bold px-5 py-2.5 rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-yellow-500 data-[state=active]:to-orange-500 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-yellow-500/30 transition-all'
          >
            {props.t('exclusive', 'store')}
          </TabsTrigger>
          <TabsTrigger
            value='early_access'
            className='text-sm font-bold px-5 py-2.5 rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-emerald-500 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-green-500/30 transition-all'
          >
            {props.t('early', 'store')}
          </TabsTrigger>
          <TabsTrigger
            value='creator'
            className='text-sm font-bold px-5 py-2.5 rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-red-500 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-orange-500/30 transition-all'
          >
            {props.t('creator', 'store')}
          </TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value='all' className='mt-0 space-y-6'>
        <FeaturedHero
          featuredItems={featuredItems}
          onPurchase={props.purchaseItem}
          t={props.t}
          userPoints={props.userPoints}
        />

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <div className='mb-6 p-4 rounded-xl bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-orange-500/10 border border-purple-500/30'>
            <h3 className='text-2xl font-black text-white flex items-center gap-3'>
              <span className='w-1.5 h-8 bg-gradient-to-b from-purple-400 to-pink-400 rounded-full' />
              {props.t('allItems', 'store')}
            </h3>
            <p className='text-sm text-slate-300 ml-6 mt-1'>
              Browse all available items in the store
            </p>
          </div>
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-5'>
            {storeItems.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <StoreItemCard
                  item={item}
                  userPoints={props.userPoints}
                  onPurchase={props.purchaseItem}
                  purchasing={props.purchasing === item.id}
                  getBadgeColor={props.getBadgeColor}
                  t={props.t}
                />
              </motion.div>
            ))}
          </div>
        </motion.div>
      </TabsContent>

      {['gameplay', 'cosmetic', 'exclusive', 'early_access', 'creator'].map(
        category => (
          <TabsContent key={category} value={category} className='mt-0'>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className='mb-6'
            >
              <h2 className='text-2xl font-black mb-2 capitalize text-white flex items-center gap-3'>
                <span className='w-1.5 h-8 bg-gradient-to-b from-purple-500 to-pink-500 rounded-full' />
                {category.replace('_', ' ')}
              </h2>
              <p className='text-sm text-slate-300 ml-6'>
                {props
                  .t('unlockFeatures', 'store')
                  .replace(
                    '{category}',
                    props.t(`categories.${category}`, 'store')
                  )}
              </p>
            </motion.div>
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'>
              {storeItems
                .filter(item => item.category === category)
                .map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <StoreItemCard
                      item={item}
                      userPoints={props.userPoints}
                      onPurchase={props.purchaseItem}
                      purchasing={props.purchasing === item.id}
                      getBadgeColor={props.getBadgeColor}
                      t={props.t}
                    />
                  </motion.div>
                ))}
            </div>
          </TabsContent>
        )
      )}
    </Tabs>
  );
}
