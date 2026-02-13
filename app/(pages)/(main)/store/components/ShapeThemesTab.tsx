'use client';

import { Target } from 'lucide-react';
import { useEffect, useState } from 'react';
import { StoreItemCard } from './StoreItemCard';
import { StoreItem, UserPoints } from './UserPoints';

interface ShapeThemesTabProps {
  t: (key: string, scope?: string) => string;
  userPoints: UserPoints;
  purchasing: string | null;
  purchaseItem: (item: StoreItem) => void;
  getBadgeColor: (category: string) => string;
}

export function ShapeThemesTab({
  t,
  userPoints,
  purchasing,
  purchaseItem,
  getBadgeColor,
}: ShapeThemesTabProps) {
  const [shapeThemes, setShapeThemes] = useState<StoreItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchShapeThemes();
  }, []);

  const fetchShapeThemes = async () => {
    try {
      const response = await fetch('/api/premium-features');
      if (response.ok) {
        const { data } = await response.json();
        const shapes = data
          .filter((item: any) => item.id.startsWith('SHAPE_'))
          .map((item: any) => ({
            id: item.id,
            name: item.name,
            description: item.description,
            cost: item.pointsCost,
            category: 'cosmetic' as const,
            subcategory: 'notes',
            icon: <Target className='w-6 h-6' />,
            badge: item.category,
            isConsumable: item.isConsumable,
            isComingSoon: item.isComingSoon,
          }));
        setShapeThemes(shapes);
      }
    } catch (error) {
      console.error('Error fetching shape themes:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className='py-20 text-center'>
        <p className='text-slate-500'>Carregando formas...</p>
      </div>
    );
  }

  if (shapeThemes.length === 0) {
    return (
      <div className='py-20 text-center rounded-3xl bg-white/5 border border-white/5 backdrop-blur-md'>
        <Target className='w-12 h-12 text-slate-800 mx-auto mb-4' />
        <p className='text-slate-500 font-black uppercase tracking-widest text-[10px]'>
          Nenhuma forma disponível
        </p>
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      <div className='flex flex-col gap-1'>
        <h2 className='text-xl font-black text-white uppercase tracking-tight'>
          Formas das Notas
        </h2>
        <p className='text-xs font-bold text-slate-500'>
          Personalize as formas das notas do jogo
        </p>
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6'>
        {shapeThemes.map(item => (
          <StoreItemCard
            key={item.id}
            item={item}
            userPoints={userPoints}
            onPurchase={purchaseItem}
            purchasing={purchasing === item.id}
            getBadgeColor={getBadgeColor}
            t={t}
          />
        ))}
      </div>
    </div>
  );
}
