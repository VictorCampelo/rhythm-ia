'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useIntl } from '@/providers/IntlProvider';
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

export function SubscriptionProfileCard() {
  const { data: session } = useSession();
  const { t } = useIntl();
  const [subscription, setSubscription] = useState<SubscriptionInfo | null>(
    null
  );
  const [loading, setLoading] = useState(true);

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
          console.log('SubscriptionProfileCard - API response:', data);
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
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Crown className='w-5 h-5 text-yellow-500' />
            {t('subscription.subscriptionStatus', 'premium')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='text-center p-6 bg-muted/50 rounded-lg'>
            <Crown className='w-12 h-12 text-muted-foreground mx-auto mb-3' />
            <p className='text-muted-foreground mb-3'>
              {t('subscription.noActiveSubscription', 'premium')}
            </p>
            <p className='text-sm text-muted-foreground'>
              {t('subscription.subscribeToUnlock', 'premium')}
            </p>
          </div>
        </CardContent>
      </Card>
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
      return 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-300 border-purple-500/30';
    }
    return 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 text-yellow-300 border-yellow-500/30';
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
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          {getSubscriptionIcon()}
          {t('subscription.subscriptionStatus', 'premium')}
        </CardTitle>
      </CardHeader>
      <CardContent className='space-y-4'>
        <div className='flex items-center justify-between'>
          <Badge className={`${getBadgeColor()} px-3 py-1.5`}>
            {getSubscriptionName()}
          </Badge>
          <Badge variant='outline' className='text-green-500 border-green-500'>
            <CheckCircle className='w-3 h-3 mr-1' />
            {t('subscription.active', 'premium')}
          </Badge>
        </div>

        <div className='grid grid-cols-2 gap-4'>
          <div className='flex items-center gap-2 p-3 bg-muted/50 rounded-lg'>
            <Calendar className='w-4 h-4 text-blue-500' />
            <div>
              <p className='text-sm font-medium'>
                {t('subscription.type', 'premium')}
              </p>
              <p className='text-xs text-muted-foreground'>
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

          <div className='flex items-center gap-2 p-3 bg-muted/50 rounded-lg'>
            <Zap className='w-4 h-4 text-yellow-500' />
            <div>
              <p className='text-sm font-medium'>
                {t('subscription.status', 'premium')}
              </p>
              <p className='text-xs text-muted-foreground capitalize'>
                {subscription.subscriptionStatus ||
                  t('subscription.active', 'premium')}
              </p>
            </div>
          </div>
        </div>

        {subscription.subscriptionPurchasedAt && (
          <div className='p-3 bg-muted/50 rounded-lg'>
            <p className='text-sm font-medium mb-1'>
              {t('subscription.subscribedOn', 'premium')}
            </p>
            <p className='text-xs text-muted-foreground'>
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

        <div>
          <p className='text-sm font-medium mb-2'>
            {t('subscription.includedFeatures', 'premium')}
          </p>
          <div className='space-y-2'>
            {getFeatures().map((feature, index) => (
              <div key={index} className='flex items-center gap-2'>
                <CheckCircle className='w-4 h-4 text-green-500' />
                <span className='text-sm text-muted-foreground'>{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
