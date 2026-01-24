'use client';

import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import {
  FileMusic,
  Loader2,
  Music,
  ShoppingBag,
  UploadCloud,
  Users,
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ExperimentalTwoColumnLayout } from '../experimental/components/ExperimentalTwoColumnLayout';
import { AccessSubscriptionsCard } from './components/AccessSubscriptionsCard';
import { QuickActions } from './components/QuickActions';
import { StoreTabs } from './components/StoreTabs';
import { StoreItem, UserPoints } from './components/UserPoints';
import { UserPremiumCardDetails } from './components/UserPremiumCardDetails';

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
      id: 'community-gallery',
      label: t('tabs.communityGallery.label', 'Community Music'),
      icon: Users,
      href: '/community-gallery',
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
    <div className='flex-1 overflow-y-auto min-h-0 scrollbar-thin scrollbar-thumb-purple-500/20 scrollbar-track-transparent'>
      {loading ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className='flex items-center justify-center min-h-[50vh] p-4'
        >
          <div className='text-center'>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            >
              <Loader2 className='w-10 h-10 mx-auto mb-4 text-purple-400' />
            </motion.div>
            <p className='text-slate-300 text-sm font-medium'>
              {t('loading', 'store')}
            </p>
          </div>
        </motion.div>
      ) : !session?.user ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className='flex items-center justify-center min-h-[50vh] p-4'
        >
          <div className='text-center max-w-md'>
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              className='mb-6'
            >
              <div className='inline-block p-6 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30'>
                <ShoppingBag className='w-16 h-16 text-purple-300' />
              </div>
            </motion.div>
            <h2 className='text-2xl font-black text-white mb-3 bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent'>
              {t('title', 'store')}
            </h2>
            <p className='text-slate-300 text-base'>
              {t('loginRequired', 'store')}
            </p>
          </div>
        </motion.div>
      ) : (
        <div className='space-y-4 pb-6'>
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className='relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-600/30 via-pink-600/20 to-orange-600/30 border-2 border-purple-500/40 p-6 md:p-8 mx-4 mt-4'
          >
            <div className='absolute inset-0 bg-[url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%239C92AC" fill-opacity="0.05"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")] opacity-30' />
            <div className='relative z-10 flex flex-col md:flex-row items-center justify-between gap-6'>
              <div className='flex-1 text-center md:text-left'>
                <motion.div
                  animate={{
                    scale: [1, 1.02, 1],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                >
                  <h1 className='text-4xl sm:text-5xl md:text-6xl font-black bg-gradient-to-r from-yellow-200 via-pink-200 to-purple-200 bg-clip-text text-transparent mb-3'>
                    {t('title', 'store')}
                  </h1>
                </motion.div>
                <p className='text-lg text-slate-200 font-semibold mb-4'>
                  {t(
                    'storeSubtitle',
                    'Unlock premium features and exclusive content'
                  )}
                </p>
                <div className='flex flex-wrap items-center justify-center md:justify-start gap-3'>
                  <div className='flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20'>
                    <ShoppingBag className='w-4 h-4 text-purple-200' />
                    <span className='text-sm font-bold text-white'>
                      {userPoints.premiumFeatures.length} Items Owned
                    </span>
                  </div>
                  {userPoints.hasActiveSubscription && (
                    <div className='flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/20 backdrop-blur-sm border border-green-400/40'>
                      <motion.div
                        animate={{ rotate: [0, 10, -10, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        <ShoppingBag className='w-4 h-4 text-green-300' />
                      </motion.div>
                      <span className='text-sm font-bold text-green-200'>
                        Premium Active
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <motion.div
                animate={{
                  rotate: [0, 5, -5, 0],
                  y: [0, -10, 0],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className='shrink-0'
              >
                <div className='p-6 rounded-2xl bg-gradient-to-br from-yellow-500/30 to-orange-500/30 border-2 border-yellow-400/50 shadow-2xl'>
                  <ShoppingBag className='w-16 h-16 md:w-20 md:h-20 text-yellow-200' />
                </div>
              </motion.div>
            </div>
          </motion.div>

          <div className='px-4'>
            <UserPremiumCardDetails t={t} userPoints={userPoints} />
          </div>

          {userPoints.hasActiveSubscription && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className='px-4'
            >
              <AccessSubscriptionsCard t={t} userPoints={userPoints} />
            </motion.div>
          )}

          <div className='px-4'>
            <QuickActions t={t} />
          </div>

          <div className='px-4'>
            <StoreTabs
              t={t}
              userPoints={userPoints}
              purchasing={purchasing}
              purchaseItem={purchaseItem}
              getBadgeColor={getBadgeColor}
            />
          </div>
        </div>
      )}
    </div>
  );

  return (
    <ExperimentalTwoColumnLayout
      leftPanelContent={leftPanelContent}
      leftPanelWidth='w-full'
      rightPanelContent={null}
      headerGradient='from-purple-500/20 via-pink-500/15 to-orange-500/20'
      showFloatingElements={true}
      volume={volume}
      onVolumeChange={setVolume}
      menuItems={menuItems}
    />
  );
}
