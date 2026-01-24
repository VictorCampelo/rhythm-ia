'use client';

import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import {
  FileMusic,
  Music,
  ShoppingBag,
  UploadCloud,
  Users,
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ExperimentalTwoColumnLayout } from '../experimental/components/ExperimentalTwoColumnLayout';
import { StoreTabs } from './components/StoreTabs';
import { StoreItem, UserPoints, storeItems } from './components/UserPoints';
import { UserPremiumCardDetails } from './components/UserPremiumCardDetails';
import { QuickActions } from './components/QuickActions';
import { AccessSubscriptionsCard } from './components/AccessSubscriptionsCard';
import { Loader2 } from 'lucide-react';

export default function StorePage() {
  const { t } = useIntl();
  const { data: session } = useSession();
  const [userPoints, setUserPoints] = useState<UserPoints>({
    points: 0,
    premiumFeatures: [],
  });
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState<string | null>(null);
  const [volume, setVolume] = useState(1);

  const menuItems = [
    {
      id: 'library',
      label: t('tabs.library.label', 'songs'),
      icon: Music,
      href: '/experimental',
      disabled: false,
    },
    {
      id: 'community',
      label: t('tabs.community.label', 'songs'),
      icon: Users,
      href: '/community',
      disabled: false,
    },
    {
      id: 'uploads',
      label: t('tabs.uploads.label', 'songs'),
      icon: UploadCloud,
      href: '/upload-experimental',
      disabled: false,
    },
    {
      id: 'collection',
      label: t('tabs.collection.label', 'songs'),
      icon: FileMusic,
      href: '/collection-experimental',
      disabled: false,
    },
  ];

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

  // Main Content
  const leftPanelContent = (
    <div className='flex-1 overflow-y-auto min-h-0 scrollbar-thin scrollbar-thumb-yellow-500/20 scrollbar-track-transparent'>
      {loading ? (
        <div className='flex items-center justify-center min-h-[50vh] p-4'>
          <div className='text-center'>
            <Loader2 className='w-8 h-8 animate-spin mx-auto mb-4 text-yellow-400' />
            <p className='text-slate-400 text-sm'>{t('loading', 'store')}</p>
          </div>
        </div>
      ) : !session?.user ? (
        <div className='flex items-center justify-center min-h-[50vh] p-4'>
          <div className='text-center'>
            <ShoppingBag className='w-12 h-12 text-slate-500 mx-auto mb-3' />
            <h2 className='text-lg font-bold text-white mb-2'>{t('title', 'store')}</h2>
            <p className='text-slate-400 text-sm'>{t('loginRequired', 'store')}</p>
          </div>
        </div>
      ) : (
        <div className='space-y-4 p-4 md:p-5'>
          {/* Page Title */}
          <div className='mb-4 pb-4 border-b border-yellow-500/10'>
            <div className='flex items-center gap-2 mb-2'>
              <div className='p-2 rounded-lg bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border border-yellow-500/30'>
                <ShoppingBag className='w-5 h-5 text-yellow-300' />
              </div>
              <h1 className='text-2xl sm:text-3xl md:text-4xl font-black bg-gradient-to-r from-yellow-300 via-orange-300 to-yellow-300 bg-clip-text text-transparent'>
                {t('title', 'store')}
              </h1>
            </div>
            <p className='text-sm text-yellow-300 font-semibold'>
              {t('storeSubtitle', 'Unlock premium features and exclusive content')}
            </p>
          </div>

          {/* User Points Card */}
          <UserPremiumCardDetails t={t} userPoints={userPoints} />

          {/* Subscription Card */}
          {userPoints.hasActiveSubscription && (
            <AccessSubscriptionsCard t={t} userPoints={userPoints} />
          )}

          {/* Quick Actions */}
          <QuickActions t={t} />

          {/* Store Tabs */}
          <StoreTabs
            t={t}
            userPoints={userPoints}
            purchasing={purchasing}
            purchaseItem={purchaseItem}
            getBadgeColor={getBadgeColor}
          />
        </div>
      )}
    </div>
  );

  return (
    <ExperimentalTwoColumnLayout
      leftPanelContent={leftPanelContent}
      leftPanelWidth='w-full'
      rightPanelContent={null}
      headerGradient='from-yellow-500/10 via-orange-500/5 to-yellow-500/10'
      showFloatingElements={true}
      volume={volume}
      onVolumeChange={setVolume}
      menuItems={menuItems}
    />
  );
}
