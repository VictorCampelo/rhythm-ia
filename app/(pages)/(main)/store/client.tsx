'use client';

import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import {
  Coins,
  Crown,
  Loader2,
  ShoppingBag,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useStripeCheckout } from '../../../hooks/use-stripe-checkout';
import { AccessSubscriptionsCard } from './components/AccessSubscriptionsCard';
import { StoreTabs } from './components/StoreTabs';
import { StoreItem, UserPoints } from './components/UserPoints';
import { UserPremiumCardDetails } from './components/UserPremiumCardDetails';

export function StoreClient() {
  const { t } = useIntl();
  const router = useRouter();
  const { data: session } = useSession();
  const { handlePaymentResult } = useStripeCheckout();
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

  useEffect(() => {
    handlePaymentResult();
    if (session?.user?.email) {
      const timer = setTimeout(() => {
        fetchUserPoints();
      }, 2000); // Increased delay to allow webhook to process
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [handlePaymentResult, session]);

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
        const itemName = t(`storeItems.${item.name}.name`, 'store') || item.name;

        toast.success(
          t('purchasedSuccessfully', 'store').replace('{itemName}', itemName),
          {
            description: `${t('pointsRemaining', 'store')}: ${userPoints.points - item.cost}`,
            duration: 4000,
          }
        );

        if (item.id.startsWith('COLOR_')) {
          setTimeout(() => {
            toast.success(
              t('themeAvailableInSettings', 'store'),
              {
                description: t('goToSettingsToApply', 'store'),
                duration: 3000,
              }
            );
          }, 1500);
        }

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
      <div className='h-[calc(100vh-3.5rem)] flex items-center justify-center bg-slate-950'>
        <div className='text-center space-y-4'>
          <div className='p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl'>
            <ShoppingBag className='w-12 h-12 text-slate-500 mx-auto mb-4' />
            <h1 className='text-2xl font-black text-white uppercase tracking-tighter'>
              {t('title', 'store')}
            </h1>
            <p className='text-slate-500 font-bold'>
              {t('loginRequired', 'store')}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className='h-[calc(100vh-3.5rem)] flex items-center justify-center bg-slate-950'>
        <div className='text-center'>
          <Loader2 className='w-12 h-12 animate-spin text-purple-500 mx-auto mb-4' />
          <p className='text-slate-500 font-black uppercase tracking-widest text-xs'>
            {t('loading', 'store')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className='h-[calc(100vh-3.5rem)] overflow-hidden flex flex-col bg-slate-950 text-slate-50 relative'>
      {/* Background Glows */}
      <div className='fixed inset-0 z-0 overflow-hidden pointer-events-none'>
        <div className='absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-indigo-500/10 rounded-full blur-[120px] animate-pulse' />
        <div className='absolute top-[20%] -right-[5%] w-[30%] h-[30%] bg-purple-500/10 rounded-full blur-[100px]' />
        <div className='absolute -bottom-[10%] left-[20%] w-[50%] h-[50%] bg-blue-500/5 rounded-full blur-[150px]' />
      </div>

      <div className='relative z-10 flex-1 flex flex-col min-h-0'>
        {/* Fixed Dashboard Header */}
        <div className='shrink-0 p-4 sm:p-6 pb-2 space-y-4 bg-slate-950/40 backdrop-blur-md border-b border-white/5'>
          <div className='max-w-[1800px] mx-auto w-full flex flex-col lg:flex-row items-center justify-between gap-4 sm:gap-6'>
            {/* Store Branding */}
            <div className='flex items-center gap-3 sm:gap-4'>
              <div className='p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/20 shadow-lg shadow-purple-500/10'>
                <ShoppingBag className='w-5 h-5 sm:w-6 sm:h-6 text-purple-400' />
              </div>
              <div>
                <h1 className='text-lg sm:text-xl lg:text-2xl font-black tracking-tightest uppercase text-white flex items-center gap-2'>
                  {t('title', 'store')}
                  <div className='px-1.5 sm:px-2 py-0.5 rounded-md bg-purple-500/10 border border-purple-500/20 text-[8px] sm:text-[10px] font-black text-purple-400 animate-pulse'>
                    LIVE
                  </div>
                </h1>
                <div className='flex items-center gap-1.5 sm:gap-2 text-[8px] sm:text-[10px] font-black text-slate-500 uppercase tracking-widest'>
                  <Crown className='w-2.5 h-2.5 sm:w-3 sm:h-3 text-yellow-500' />
                  {t('subtitle', 'store')}
                </div>
              </div>
            </div>

            {/* Points & Balance Widget */}
            <div className='flex items-center gap-2 sm:gap-4 bg-white/5 border border-white/10 rounded-xl sm:rounded-2xl px-3 sm:px-4 py-2 sm:py-3 backdrop-blur-xl group hover:bg-white/10 transition-colors cursor-default w-full lg:w-auto justify-center lg:justify-start'>
              <div className='flex items-center gap-2 sm:gap-3 pr-2 sm:pr-4 border-r border-white/10'>
                <div className='p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-yellow-500/10 border border-yellow-500/20 group-hover:scale-110 transition-transform'>
                  <Coins className='w-4 h-4 sm:w-5 sm:h-5 text-yellow-400' />
                </div>
                <div className='flex flex-col'>
                  <span className='text-base sm:text-xl font-black text-white leading-none tabular-nums'>
                    {userPoints.points.toLocaleString()}
                  </span>
                  <span className='text-[7px] sm:text-[8px] font-black text-slate-500 uppercase tracking-widest'>
                    {t('pointsBalance', 'store')}
                  </span>
                </div>
              </div>

              <Link href='/store/points'>
                <button className='flex flex-col items-center gap-0.5 sm:gap-1 group/btn'>
                  <div className='p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-green-500/10 border border-green-500/20 group-hover/btn:bg-green-500/20 transition-colors'>
                    <Sparkles className='w-3.5 h-3.5 sm:w-4 sm:h-4 text-green-400' />
                  </div>
                  <span className='text-[6px] sm:text-[7px] font-black text-green-400 uppercase tracking-widest leading-none'>
                    COMPRAR
                  </span>
                </button>
              </Link>

              <div className='flex items-center gap-2 sm:gap-3 pl-2 sm:pl-4 border-l border-white/10'>
                <div className='p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-indigo-500/10 border border-indigo-500/20'>
                  <TrendingUp className='w-4 h-4 sm:w-5 sm:h-5 text-indigo-400' />
                </div>
                <div className='flex flex-col'>
                  <span className='text-[10px] sm:text-xs font-black text-white uppercase'>
                    {userPoints.hasActiveSubscription ? 'PREMIUM' : 'BÁSICO'}
                  </span>
                  <span className='text-[7px] sm:text-[8px] font-black text-slate-500 uppercase tracking-widest'>
                    STATUS
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Main Content Container */}
        <div className='flex-1 overflow-y-auto custom-scrollbar bg-slate-950/50'>
          <div className='p-4 sm:p-6 lg:p-8 max-w-[1800px] mx-auto w-full space-y-8'>
            {/* Promo Banner */}
            {!userPoints.hasActiveSubscription && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className='relative overflow-hidden rounded-3xl group cursor-pointer'
              >
                <div className='absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-700 opacity-90 group-hover:opacity-100 transition-opacity' />
                <div className='absolute -right-20 -top-20 w-80 h-80 bg-white/10 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-700' />
                <div className='relative z-10 p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8'>
                  <div className='space-y-4 text-center md:text-left'>
                    <div className='inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 border border-white/10 text-[10px] font-black text-white uppercase tracking-widest'>
                      <Sparkles className='w-3 h-3' />
                      OFERTA LIMITADA
                    </div>
                    <h2 className='text-3xl sm:text-4xl font-black text-white leading-none uppercase tracking-tighter'>
                      SEJA UM MEMBRO PREMIUM
                    </h2>
                    <p className='text-white/70 font-bold max-w-md'>
                      Desbloqueie acesso instantâneo a todas as músicas
                      exclusivas, ganhe o dobro de pontos e remova todos os
                      anúncios hoje mesmo.
                    </p>
                  </div>
                  <button
                    onClick={() => router.push('/store/subscription')}
                    className='h-14 px-10 rounded-2xl bg-white text-indigo-600 font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl shadow-white/10'
                  >
                    QUERO SER PREMIUM
                  </button>
                </div>
              </motion.div>
            )}

            <StoreTabs
              t={t}
              userPoints={userPoints}
              purchasing={purchasing}
              purchaseItem={purchaseItem}
              getBadgeColor={getBadgeColor}
            />

            {userPoints.hasActiveSubscription && (
              <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
                <UserPremiumCardDetails t={t} userPoints={userPoints} />
                <AccessSubscriptionsCard t={t} userPoints={userPoints} />
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.02);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(168, 85, 247, 0.2);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(168, 85, 247, 0.4);
        }
      `}</style>
    </div>
  );
}
