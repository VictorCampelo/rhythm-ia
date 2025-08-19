"use client";

import { useState, useEffect } from "react";
import { Crown, Sparkles, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useSession } from "next-auth/react";

interface SubscriptionStatus {
  hasActiveSubscription: boolean;
  subscriptionType?: string;
  isYearlySubscription?: boolean;
}

export function SubscriptionStatus() {
  const { data: session } = useSession();
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session?.user?.email) {
      fetchSubscriptionStatus();
    }
  }, [session?.user?.email]);

  const fetchSubscriptionStatus = async () => {
    try {
      const response = await fetch('/api/user-points');
      if (response.ok) {
        const data = await response.json();
        console.log('SubscriptionStatus - API response:', data);
        setSubscription({
          hasActiveSubscription: data.hasActiveSubscription || false,
          subscriptionType: data.subscriptionType,
          isYearlySubscription: data.isYearlySubscription || false
        });
      }
    } catch (error) {
      console.error('Error fetching subscription status:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!session?.user || loading) {
    return null;
  }

  if (!subscription?.hasActiveSubscription) {
    return null;
  }

  const getSubscriptionIcon = () => {
    if (subscription.subscriptionType?.includes('plus')) {
      return <Sparkles className="w-4 h-4" />;
    }
    return <Star className="w-4 h-4" />;
  };

  const getSubscriptionName = () => {
    if (subscription.subscriptionType?.includes('plus')) {
      return subscription.isYearlySubscription ? 'Premium Plus Yearly' : 'Premium Plus Monthly';
    }
    return subscription.isYearlySubscription ? 'Premium Yearly' : 'Premium Monthly';
  };

  const getBadgeColor = () => {
    if (subscription.subscriptionType?.includes('plus')) {
      return 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-300 border-purple-500/30';
    }
    return 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 text-yellow-300 border-yellow-500/30';
  };

  return (
    <Badge className={`${getBadgeColor()} flex items-center gap-2 px-3 py-1.5 text-xs font-medium`}>
      {getSubscriptionIcon()}
      <span className="hidden sm:inline">{getSubscriptionName()}</span>
      <span className="sm:hidden">Premium</span>
    </Badge>
  );
}
