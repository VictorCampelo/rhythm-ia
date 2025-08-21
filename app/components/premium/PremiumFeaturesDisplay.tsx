'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAchievements } from '@/hooks/useAchievements';
import { PremiumFeature } from '@/lib/types/collections';
import { Coins, Lock, Sparkles } from 'lucide-react';
import { useIntl } from '@/providers/IntlProvider';

const categoryColors = {
  cosmetic: 'bg-purple-500 text-white',
  gameplay: 'bg-blue-500 text-white',
  exclusive: 'bg-yellow-500 text-black',
  early_access: 'bg-green-500 text-white',
};

const categoryIcons = {
  cosmetic: '🎨',
  gameplay: '⚡',
  exclusive: '💎',
  early_access: '🚀',
};

export function PremiumFeaturesDisplay() {
  const { data: session } = useSession();
  const { userPoints, refreshAchievements } = useAchievements();
  const { t } = useIntl();
  const [features, setFeatures] = useState<PremiumFeature[]>([]);
  const [loading, setLoading] = useState(false);
  const [purchasing, setPurchasing] = useState<string | null>(null);

  useEffect(() => {
    fetchFeatures();
  }, []);

  const fetchFeatures = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/premium-features');
      if (response.ok) {
        const data = await response.json();
        setFeatures(data);
      }
    } catch (error) {
      console.error('Error fetching premium features:', error);
    } finally {
      setLoading(false);
    }
  };

  const purchaseFeature = async (featureId: string) => {
    if (!session?.user) return;

    setPurchasing(featureId);
    try {
      const response = await fetch('/api/premium-features/purchase', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ featureId }),
      });

      if (response.ok) {
        await refreshAchievements();
        fetchFeatures();
      } else {
        const error = await response.json();
        alert(error.error || 'Erro ao comprar feature');
      }
    } catch (error) {
      console.error('Error purchasing feature:', error);
      alert('Erro ao comprar feature');
    } finally {
      setPurchasing(null);
    }
  };

  if (loading) {
    return (
      <div className='space-y-4'>
        <div className='h-8 bg-muted/50 rounded animate-pulse'></div>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className='h-48 bg-muted/50 rounded animate-pulse'
            ></div>
          ))}
        </div>
      </div>
    );
  }

  if (!session?.user) {
    return (
      <Card>
        <CardContent className='p-6 text-center'>
          <Lock className='w-12 h-12 mx-auto text-muted-foreground mb-4' />
          <p className='text-muted-foreground'>
            {t('premiumFeatures.loginToAccess', 'premium')}
          </p>
        </CardContent>
      </Card>
    );
  }

  const totalPoints = userPoints?.totalPoints || 0;

  return (
    <div className='space-y-6'>
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Coins className='w-5 h-5 text-yellow-500' />
            {t('premiumFeatures.yourPoints', 'premium')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='text-3xl font-bold text-yellow-500'>
            {totalPoints.toLocaleString()}
          </div>
          <p className='text-sm text-muted-foreground mt-1'>
            {t('premiumFeatures.usePointsToUnlock', 'premium')}
          </p>
        </CardContent>
      </Card>

      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
        {features.map(feature => {
          const canAfford = totalPoints >= feature.pointsCost;
          const isPurchasing = purchasing === feature.id;

          return (
            <Card key={feature.id} className='relative overflow-hidden'>
              <CardHeader className='pb-3'>
                <div className='flex items-center justify-between'>
                  <div className='text-2xl'>{feature.icon}</div>
                  <Badge className={categoryColors[feature.category]}>
                    {categoryIcons[feature.category]}{' '}
                    {t(
                      `premiumFeatures.category.${feature.category}`,
                      'premium'
                    )}
                  </Badge>
                </div>
                <CardTitle className='text-lg'>{feature.name}</CardTitle>
              </CardHeader>

              <CardContent className='pt-0'>
                <p className='text-sm text-muted-foreground mb-4'>
                  {feature.description}
                </p>

                <div className='flex items-center justify-between mb-4'>
                  <span className='text-sm text-muted-foreground'>
                    {t('premiumFeatures.cost', 'premium')}
                  </span>
                  <span className='font-medium text-yellow-500 flex items-center gap-1'>
                    <Coins className='w-4 h-4' />
                    {feature.pointsCost.toLocaleString()}
                  </span>
                </div>

                {feature.isLimited && feature.availableUntil && (
                  <div className='mb-4 p-2 bg-orange-500/10 rounded text-xs text-orange-600'>
                    {t('premiumFeatures.availableUntil', 'premium')}{' '}
                    {new Date(feature.availableUntil).toLocaleDateString()}
                  </div>
                )}

                <Button
                  onClick={() => purchaseFeature(feature.id)}
                  disabled={!canAfford || isPurchasing}
                  className='w-full'
                  variant={canAfford ? 'default' : 'secondary'}
                >
                  {isPurchasing ? (
                    t('premiumFeatures.buying', 'premium')
                  ) : canAfford ? (
                    <>
                      <Sparkles className='w-4 h-4 mr-2' />
                      {t('premiumFeatures.buy', 'premium')}
                    </>
                  ) : (
                    <>
                      <Lock className='w-4 h-4 mr-2' />
                      {t('premiumFeatures.insufficientPoints', 'premium')}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
