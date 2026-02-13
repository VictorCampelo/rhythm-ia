'use client';

import { useIntl } from '@/providers/IntlProvider';
import { CheckCircle, Crown, Settings, Sparkles, Star } from 'lucide-react';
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
  const [portalLoading, setPortalLoading] = useState(false);

  useEffect(() => {
    if (session?.user?.email) {
      fetchSubscriptionInfo();
    }
  }, [session?.user?.email]);

  const fetchSubscriptionInfo = async () => {
    try {
      const response = await fetch('/api/user-points', {
        credentials: 'include',
      });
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

  const handleManageSubscription = async () => {
    try {
      setPortalLoading(true);
      const response = await fetch('/api/stripe/create-portal-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to create portal session');
      }

      const { success, data } = await response.json();
      if (success && data?.url) {
        window.location.href = data.url;
      } else {
        throw new Error('Invalid portal session response');
      }
    } catch (error) {
      console.error('Error opening billing portal:', error);
      // You could add a toast notification here
      alert('Erro ao abrir portal de gerenciamento. Tente novamente.');
    } finally {
      setPortalLoading(false);
    }
  };

  if (!session?.user || loading) {
    return null;
  }

  if (!subscription?.hasActiveSubscription) {
    return (
      <div className='text-center p-3'>
        <Crown className='w-8 h-8 text-muted-foreground mx-auto mb-2' />
        <p className='text-xs text-slate-400'>
          {t('subscription.noActiveSubscription', 'premium')}
        </p>
      </div>
    );
  }

  const getSubscriptionIcon = () => {
    if (subscription.subscriptionType?.includes('plus')) {
      return <Sparkles className='w-4 h-4 text-purple-500' />;
    }
    return <Star className='w-4 h-4 text-yellow-500' />;
  };

  const getSubscriptionName = () => {
    if (subscription.subscriptionType?.includes('plus')) {
      return subscription.isYearlySubscription
        ? 'Premium Plus Anual'
        : 'Premium Plus';
    }
    return subscription.isYearlySubscription ? 'Premium Anual' : 'Premium';
  };

  return (
    <div className='space-y-2'>
      <div className='flex items-center justify-between gap-1'>
        <div className='flex items-center gap-2'>
          {getSubscriptionIcon()}
          <span className='text-xs font-bold text-slate-300'>
            {getSubscriptionName()}
          </span>
        </div>
        <div className='flex items-center gap-1 text-green-500'>
          <CheckCircle className='w-3.5 h-3.5' />
          <span className='text-[10px] font-bold uppercase'>Ativo</span>
        </div>
      </div>

      {subscription.subscriptionPurchasedAt && (
        <p className='text-[10px] text-slate-500'>
          Desde{' '}
          {new Date(subscription.subscriptionPurchasedAt).toLocaleDateString(
            'pt-BR'
          )}
        </p>
      )}

      <button
        onClick={handleManageSubscription}
        disabled={portalLoading}
        className='mt-3 w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-bold uppercase tracking-widest text-amber-200 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-400/30 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
      >
        <Settings className='w-3.5 h-3.5' />
        {portalLoading ? 'Carregando...' : 'Gerenciar Assinatura'}
      </button>
    </div>
  );
}
