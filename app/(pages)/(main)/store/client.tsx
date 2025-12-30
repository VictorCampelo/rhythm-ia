'use client';

import { useIntl } from '@/providers/IntlProvider';
import { Loader2 } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { AccessSubscriptionsCard } from './components/AccessSubscriptionsCard';
import { QuickActions } from './components/QuickActions';
import { StoreTabs } from './components/StoreTabs';
import { StoreItem, UserPoints } from './components/UserPoints';
import { UserPremiumCardDetails } from './components/UserPremiumCardDetails';

export function StoreClient() {
  const { t } = useIntl();
  const { data: session } = useSession();
  const [userPoints, setUserPoints] = useState<UserPoints>({
    points: 0,
    premiumFeatures: [],
  });
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState<string | null>(null);

  useEffect(() => {
    if (session?.user?.email) {
      fetchUserPoints();
    }
  }, [session]);

  const fetchUserPoints = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/user-points');
      if (response.ok) {
        const { success, data } = await response.json();
        if (success && data) {
          setUserPoints(data);
        }
      }
    } catch (error) {
      console.error('Error fetching user points:', error);
    } finally {
      setLoading(false);
    }
  };

  const purchaseItem = async (item: StoreItem) => {
    if (!session?.user?.email) {
      toast.error(t('pleaseLoginToPurchase', 'store'));
      return;
    }

    if (userPoints.points < item.cost) {
      toast.error(t('insufficientPointsError', 'store'));
      return;
    }

    if (userPoints.premiumFeatures.includes(item.id)) {
      toast.error(t('alreadyOwned', 'store'));
      return;
    }

    setPurchasing(item.id);
    try {
      const response = await fetch('/api/store/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId: item.id, cost: item.cost }),
      });

      if (response.ok) {
        toast.success(
          t('purchasedSuccessfully', 'store').replace(
            '{itemName}',
            t(`storeItems.${item.name}.name`, 'store')
          )
        );
        fetchUserPoints();
      } else {
        const errorData = await response.json();
        toast.error(
          errorData.error?.message ||
            errorData.error ||
            t('errorPurchasingItem', 'store')
        );
      }
    } catch {
      toast.error(t('errorProcessingPurchase', 'store'));
    } finally {
      setPurchasing(null);
    }
  };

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
        return '';
    }
  };

  if (!session?.user) {
    return (
      <div className='container mx-auto px-4 py-8 max-w-4xl'>
        <div className='text-center'>
          <h1 className='text-3xl font-bold mb-4'>{t('title', 'store')}</h1>
          <p className='text-muted-foreground'>{t('loginRequired', 'store')}</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className='container mx-auto px-4 py-6 sm:py-8 max-w-6xl'>
        <div className='flex items-center justify-center min-h-[50vh]'>
          <div className='text-center'>
            <Loader2 className='w-8 h-8 sm:w-12 sm:h-12 animate-spin mx-auto mb-4' />
            <p className='text-muted-foreground'>{t('loading', 'store')}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='container mx-auto px-4 py-6 sm:py-8 max-w-6xl'>
      <div className='mb-6 sm:mb-8'>
        <h1 className='text-2xl sm:text-3xl font-bold mb-4'>
          {t('title', 'store')}
        </h1>

        <UserPremiumCardDetails t={t} userPoints={userPoints} />

        {userPoints.hasActiveSubscription && (
          <AccessSubscriptionsCard t={t} userPoints={userPoints} />
        )}

        {/* Quick Actions Section */}
        <QuickActions t={t} />
      </div>

      <StoreTabs
        t={t}
        userPoints={userPoints}
        purchasing={purchasing}
        purchaseItem={purchaseItem}
        getBadgeColor={getBadgeColor}
      ></StoreTabs>
    </div>
  );
}
