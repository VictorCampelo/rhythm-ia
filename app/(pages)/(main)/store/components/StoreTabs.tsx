'use client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Image,
  LayoutGrid,
  Music,
  Palette,
  ShoppingBag,
  Sparkles,
  Target,
  Wand2,
  Zap,
} from 'lucide-react';
import { ColorThemesTab } from './ColorThemesTab';
import { ShapeThemesTab } from './ShapeThemesTab';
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
    { id: 'themes', label: props.t('themes', 'store'), icon: Palette },
    { id: 'backgrounds', label: props.t('backgrounds', 'store'), icon: Image },
    { id: 'colors', label: props.t('colors', 'store'), icon: Sparkles },
    { id: 'notes', label: props.t('notes', 'store'), icon: Target },
    { id: 'effects', label: props.t('effects', 'store'), icon: Zap },
    { id: 'trails', label: props.t('trails', 'store'), icon: Wand2 },
    { id: 'sounds', label: props.t('sounds', 'store'), icon: Music },
    {
      id: 'visualizers',
      label: props.t('visualizers', 'store'),
      icon: LayoutGrid,
    },
  ];

  return (
    <Tabs defaultValue='themes' className='w-full space-y-8'>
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
        {categories.map(category => (
          <TabsContent
            key={category.id}
            value={category.id}
            className='mt-0 focus-visible:outline-none'
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className='space-y-6'
            >
              {category.id === 'colors' ? (
                <ColorThemesTab
                  t={props.t}
                  userPoints={props.userPoints}
                  purchasing={props.purchasing}
                  purchaseItem={props.purchaseItem}
                  getBadgeColor={props.getBadgeColor}
                />
              ) : category.id === 'notes' ? (
                <ShapeThemesTab
                  t={props.t}
                  userPoints={props.userPoints}
                  purchasing={props.purchasing}
                  purchaseItem={props.purchaseItem}
                  getBadgeColor={props.getBadgeColor}
                />
              ) : (
                <>
                  <div className='flex flex-col gap-1'>
                    <h2 className='text-xl font-black text-white uppercase tracking-tight'>
                      {category.label}
                    </h2>
                    <p className='text-xs font-bold text-slate-500'>
                      {props
                        .t('subcategoryDescription', 'store')
                        .replace('{category}', category.label)}
                    </p>
                  </div>

                  <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6'>
                    {storeItems.filter(item => item.subcategory === category.id)
                      .length > 0 ? (
                      storeItems
                        .filter(item => item.subcategory === category.id)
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
                          {props.t('noItemsAvailable', 'store')}
                        </p>
                      </div>
                    )}
                  </div>
                </>
              )}
            </motion.div>
          </TabsContent>
        ))}
      </AnimatePresence>
    </Tabs>
  );
}
