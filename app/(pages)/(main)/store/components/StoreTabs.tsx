'use client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Gamepad2,
  LayoutGrid,
  Mic,
  Palette,
  ShoppingBag,
  Star,
  Timer,
} from 'lucide-react';
import { StoreItemCard } from './StoreItemCard';
import { StoreItem, UserPoints, storeItems } from './UserPoints';

export function StoreTabs(props: {
  t: (key: string, scope?: string) => string;
  userPoints: UserPoints;
  purchasing: string | null;
  purchaseItem: (item: StoreItem) => void;
  getBadgeColor: (category: string) => string;
}) {
  const categories = [
    { id: 'all', label: props.t('all', 'store'), icon: LayoutGrid },
    { id: 'gameplay', label: props.t('game', 'store'), icon: Gamepad2 },
    { id: 'cosmetic', label: props.t('cosmetic', 'store'), icon: Palette },
    { id: 'exclusive', label: props.t('exclusive', 'store'), icon: Star },
    { id: 'early_access', label: props.t('early', 'store'), icon: Timer },
    { id: 'creator', label: props.t('creator', 'store'), icon: Mic },
  ];

  return (
    <Tabs defaultValue='all' className='w-full space-y-8'>
      <div className='flex items-center justify-between gap-4 pb-2 border-b border-white/5'>
        <TabsList className='flex h-auto bg-transparent p-0 gap-2 overflow-x-auto scrollbar-hide'>
          {categories.map(cat => (
            <TabsTrigger
              key={cat.id}
              value={cat.id}
              className='flex items-center gap-2 px-4 py-2.5 rounded-xl border border-transparent data-[state=active]:bg-white/5 data-[state=active]:border-white/10 data-[state=active]:text-white text-slate-500 hover:text-slate-300 transition-all group shrink-0'
            >
              <cat.icon className='w-4 h-4 group-data-[state=active]:text-purple-400 group-data-[state=active]:scale-110 transition-transform' />
              <span className='text-[10px] font-black uppercase tracking-widest'>
                {cat.label}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      <AnimatePresence mode='wait'>
        <TabsContent value='all' className='mt-0 focus-visible:outline-none'>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6'
          >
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
          </motion.div>
        </TabsContent>

        {['gameplay', 'cosmetic', 'exclusive', 'early_access', 'creator'].map(
          category => (
            <TabsContent
              key={category}
              value={category}
              className='mt-0 focus-visible:outline-none'
            >
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className='space-y-6'
              >
                <div className='flex flex-col gap-1'>
                  <h2 className='text-xl font-black text-white uppercase tracking-tight'>
                    {categories.find(c => c.id === category)?.label}
                  </h2>
                  <p className='text-xs font-bold text-slate-500'>
                    {props
                      .t('unlockFeatures', 'store')
                      .replace(
                        '{category}',
                        props.t(`categories.${category}`, 'store')
                      )}
                  </p>
                </div>

                <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6'>
                  {storeItems.filter(item => item.category === category)
                    .length > 0 ? (
                    storeItems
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
                      ))
                  ) : (
                    <div className='col-span-full py-20 text-center rounded-3xl bg-white/5 border border-white/5 backdrop-blur-md'>
                      <ShoppingBag className='w-12 h-12 text-slate-800 mx-auto mb-4' />
                      <p className='text-slate-500 font-black uppercase tracking-widest text-[10px]'>
                        Nenhum item disponível nesta categoria
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            </TabsContent>
          )
        )}
      </AnimatePresence>
    </Tabs>
  );
}
