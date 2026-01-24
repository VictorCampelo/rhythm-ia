'use client';

import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import {
  Calendar,
  CheckCircle,
  Crown,
  Sparkles,
  Star,
  Zap,
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';

interface SubscriptionInfo {
  hasActiveSubscription: boolean;
  subscriptionType?: string;
  isYearlySubscription?: boolean;
  subscriptionPurchasedAt?: string;
  subscriptionStatus?: string;
}

interface ExperimentalSubscriptionCardProps {
  variant?: 'default' | 'compact';
}

export function ExperimentalSubscriptionCard({
  variant = 'default',
}: ExperimentalSubscriptionCardProps) {
  const { data: session } = useSession();
  const { t } = useIntl();
  const [subscription, setSubscription] = useState<SubscriptionInfo | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const isCompact = variant === 'compact';

  useEffect(() => {
    if (session?.user?.email) {
      fetchSubscriptionInfo();
    }
  }, [session?.user?.email]);

  const fetchSubscriptionInfo = async () => {
    try {
      const response = await fetch('/api/user-points');
      if (response.ok) {
        const { success, data } = await response.json();
        if (success && data) {
          setSubscription({
            hasActiveSubscription: data.hasActiveSubscription || false,
            subscriptionType: data.subscriptionType,
            isYearlySubscription: data.isYearlySubscription || false,
            subscriptionPurchasedAt: data.subscriptionPurchasedAt,
            subscriptionStatus: data.subscriptionStatus,
          });
        }
      }
    } catch (error) {
      console.error('Error fetching subscription info:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!session?.user || loading) {
    return null;
  }

  if (!subscription?.hasActiveSubscription) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className={`bg-slate-900/95 backdrop-blur-2xl ${
          isCompact ? 'rounded-xl p-2' : 'rounded-2xl p-3'
        } border-2 border-white/10 shadow-2xl relative overflow-hidden`}
      >
        <motion.div
          animate={{
            opacity: [0.1, 0.2, 0.1],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className='absolute inset-0 bg-gradient-to-br from-yellow-500/5 via-orange-500/5 to-yellow-500/5'
        />
        <div className='relative z-10 text-center'>
          <motion.div
            animate={{
              scale: [1, 1.1, 1],
              rotate: [0, 5, -5, 0],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <Crown className='w-8 h-8 text-yellow-500/30 mx-auto mb-2' />
          </motion.div>
          <h3
            className={`${
              isCompact ? 'text-sm' : 'text-base'
            } font-bold text-white mb-1.5 flex items-center justify-center gap-2`}
          >
            <Crown className='w-4 h-4 text-yellow-500' />
            {t('subscription.subscriptionStatus', 'premium')}
          </h3>
          <p
            className={`text-slate-400 mb-2 ${isCompact ? 'text-xs' : 'text-sm'}`}
          >
            {t('subscription.noActiveSubscription', 'premium')}
          </p>
          <p className='text-[10px] text-slate-500'>
            {t('subscription.subscribeToUnlock', 'premium')}
          </p>
        </div>
      </motion.div>
    );
  }

  const getSubscriptionIcon = () => {
    if (subscription.subscriptionType?.includes('plus')) {
      return <Sparkles className='w-5 h-5 text-purple-500' />;
    }
    return <Star className='w-5 h-5 text-yellow-500' />;
  };

  const getSubscriptionName = () => {
    if (subscription.subscriptionType?.includes('plus')) {
      return subscription.isYearlySubscription
        ? t('subscription.plans.premiumPlusYearly', 'premium')
        : t('subscription.plans.premiumPlusMonthly', 'premium');
    }
    return subscription.isYearlySubscription
      ? t('subscription.plans.premiumYearly', 'premium')
      : t('subscription.plans.premiumMonthly', 'premium');
  };

  const getBadgeColor = () => {
    if (subscription.subscriptionType?.includes('plus')) {
      return 'from-purple-500/20 to-pink-500/20 text-purple-300 border-purple-500/40';
    }
    return 'from-yellow-500/20 to-orange-500/20 text-yellow-300 border-yellow-500/40';
  };

  const getFeatures = () => {
    if (subscription.subscriptionType?.includes('plus')) {
      return [
        t('subscription.features.allMusic', 'premium'),
        t('subscription.features.unlimitedPractice', 'premium'),
        t('subscription.features.advancedStats', 'premium'),
        t('subscription.features.replaySystem', 'premium'),
        t('subscription.features.creatorTools', 'premium'),
        t('subscription.features.prioritySupport', 'premium'),
      ];
    }
    return [
      t('subscription.features.allMusic', 'premium'),
      t('subscription.features.unlimitedPractice', 'premium'),
      t('subscription.features.advancedStats', 'premium'),
      t('subscription.features.replaySystem', 'premium'),
    ];
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className={`backdrop-blur-2xl ${
        isCompact ? 'rounded-xl p-2' : 'rounded-2xl p-3'
      } border-2 shadow-2xl relative overflow-hidden group ${
        subscription.subscriptionType?.includes('plus')
          ? 'bg-gradient-to-br from-pink-400/40 via-fuchsia-500/35 to-rose-800/40 border-pink-400/50 shadow-xl'
          : 'bg-gradient-to-br from-yellow-400/40 via-orange-500/35 to-amber-800/40 border-yellow-400/50 shadow-xl'
      }`}
    >
      {/* Animated Background */}
      <motion.div
        animate={{
          opacity: [0.15, 0.3, 0.15],
          scale: [1, 1.02, 1],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className={`absolute inset-0 bg-gradient-to-br ${
          subscription.subscriptionType?.includes('plus')
            ? 'from-pink-400/20 via-fuchsia-400/20 to-rose-400/20'
            : 'from-yellow-400/20 via-orange-400/20 to-amber-400/20'
        }`}
      />

      {/* Shimmer */}
      <motion.div
        animate={{
          x: ['-100%', '100%'],
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: 'linear',
        }}
        className='absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent'
      />

      <div className={`relative z-10 ${isCompact ? 'space-y-2' : 'space-y-3'}`}>
        {/* Header */}
        <div className='flex items-center gap-2 mb-2'>
          {getSubscriptionIcon()}
          <h3
            className={`${isCompact ? 'text-sm' : 'text-base'} font-bold text-white`}
          >
            {t('subscription.subscriptionStatus', 'premium')}
          </h3>
        </div>

        {/* Badges */}
        <div className='flex items-center justify-between flex-wrap gap-2'>
          <motion.div
            whileHover={{ scale: 1.05 }}
            className={`bg-gradient-to-r ${getBadgeColor()} px-3 ${
              isCompact ? 'py-1 text-xs' : 'py-1.5 text-sm'
            } rounded-lg border-2 font-semibold`}
          >
            {getSubscriptionName()}
          </motion.div>
          <motion.div
            whileHover={{ scale: 1.05 }}
            className={`flex items-center gap-1 px-3 ${
              isCompact ? 'py-1 text-xs' : 'py-1.5 text-sm'
            } bg-green-500/20 text-green-400 border-2 border-green-500/40 rounded-lg font-semibold`}
          >
            <CheckCircle className='w-3 h-3' />
            {t('subscription.active', 'premium')}
          </motion.div>
        </div>

        {/* Info Grid */}
        <div className='grid grid-cols-2 gap-2'>
          <div
            className={`flex items-center gap-2 ${
              isCompact ? 'p-1.5' : 'p-2'
            } bg-slate-800/50 rounded-lg border border-slate-700/30`}
          >
            <Calendar className='w-4 h-4 text-blue-400' />
            <div>
              <p
                className={`${isCompact ? 'text-[10px]' : 'text-xs'} font-semibold text-slate-400`}
              >
                {t('subscription.type', 'premium')}
              </p>
              <p
                className={`${isCompact ? 'text-[10px]' : 'text-xs'} text-slate-300`}
              >
                {subscription.isYearlySubscription
                  ? t('subscription.plans.premiumYearly', 'premium').split(
                      ' '
                    )[1]
                  : t('subscription.plans.premiumMonthly', 'premium').split(
                      ' '
                    )[1]}
              </p>
            </div>
          </div>

          <div
            className={`flex items-center gap-2 ${
              isCompact ? 'p-1.5' : 'p-2'
            } bg-slate-800/50 rounded-lg border border-slate-700/30`}
          >
            <Zap className='w-4 h-4 text-yellow-400' />
            <div>
              <p
                className={`${isCompact ? 'text-[10px]' : 'text-xs'} font-semibold text-slate-400`}
              >
                {t('subscription.status', 'premium')}
              </p>
              <p
                className={`${isCompact ? 'text-[10px]' : 'text-xs'} text-slate-300 capitalize`}
              >
                {subscription.subscriptionStatus ||
                  t('subscription.active', 'premium')}
              </p>
            </div>
          </div>
        </div>

        {/* Purchase Date */}
        {subscription.subscriptionPurchasedAt && (
          <div
            className={`${
              isCompact ? 'p-1.5' : 'p-2'
            } bg-slate-800/50 rounded-lg border border-slate-700/30`}
          >
            <p
              className={`${isCompact ? 'text-[10px]' : 'text-xs'} font-semibold text-slate-400 mb-0.5`}
            >
              {t('subscription.subscribedOn', 'premium')}
            </p>
            <p
              className={`${isCompact ? 'text-[10px]' : 'text-xs'} text-slate-300`}
            >
              {new Date(
                subscription.subscriptionPurchasedAt
              ).toLocaleDateString('pt-BR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
              })}
            </p>
          </div>
        )}

        {/* Features */}
        <div>
          <p
            className={`${isCompact ? 'text-xs' : 'text-sm'} font-semibold text-white mb-2`}
          >
            {t('subscription.includedFeatures', 'premium')}
          </p>
          <div className='space-y-1.5'>
            {getFeatures()
              .slice(0, isCompact ? 3 : undefined)
              .map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + index * 0.05 }}
                  className={`flex items-center gap-2 ${isCompact ? 'text-xs' : ''}`}
                >
                  <CheckCircle className='w-4 h-4 text-green-400 flex-shrink-0' />
                  <span
                    className={`${isCompact ? 'text-xs' : 'text-sm'} text-slate-300`}
                  >
                    {feature}
                  </span>
                </motion.div>
              ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
