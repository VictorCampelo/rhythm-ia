'use client';

import { Sparkles, Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useUserData } from '@/contexts/UserDataContext';

export function SubscriptionStatus() {
  const {
    hasActiveSubscription,
    subscriptionType,
    isYearlySubscription,
    loading,
    isAuthenticated,
  } = useUserData();

  if (!isAuthenticated || loading || !hasActiveSubscription) {
    return null;
  }

  const getSubscriptionIcon = () => {
    if (subscriptionType?.includes('plus')) {
      return <Sparkles className='w-4 h-4' />;
    }
    return <Star className='w-4 h-4' />;
  };

  const getSubscriptionName = () => {
    if (subscriptionType?.includes('plus')) {
      return isYearlySubscription
        ? 'Premium Plus Yearly'
        : 'Premium Plus Monthly';
    }
    return isYearlySubscription ? 'Premium Yearly' : 'Premium Monthly';
  };

  const getBadgeColor = () => {
    if (subscriptionType?.includes('plus')) {
      return 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-300 border-purple-500/30';
    }
    return 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 text-yellow-300 border-yellow-500/30';
  };

  return (
    <Badge
      className={`${getBadgeColor()} flex items-center gap-2 px-3 py-1.5 text-xs font-medium`}
    >
      {getSubscriptionIcon()}
      <span className='hidden sm:inline'>{getSubscriptionName()}</span>
      <span className='sm:hidden'>Premium</span>
    </Badge>
  );
}
