import { useSession } from 'next-auth/react';
import { useCallback, useEffect, useState } from 'react';

export interface UserPointsData {
  points: number;
  premiumFeatures: string[];
  hasActiveSubscription?: boolean;
  subscriptionType?: string;
  subscriptionStatus?: string;
  isYearlySubscription?: boolean;
  subscriptionPurchasedAt?: string;
}

interface UseUserPointsReturn {
  data: UserPointsData | null;
  loading: boolean;
  isAuthenticated: boolean;
  refreshData: () => Promise<void>;
  // Convenience getters
  points: number;
  premiumFeatures: string[];
  hasActiveSubscription: boolean;
  subscriptionType?: string;
  isYearlySubscription?: boolean;
}

export function useUserPoints(): UseUserPointsReturn {
  const { data: session } = useSession();
  const [data, setData] = useState<UserPointsData | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchUserData = useCallback(async () => {
    if (!session?.user) {
      setData(null);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/user-points');
      if (response.ok) {
        const { success, data } = await response.json();
        if (success && data) {
          setData({
            points: data.points || 0,
            premiumFeatures: data.premiumFeatures || [],
            hasActiveSubscription: data.hasActiveSubscription || false,
            subscriptionType: data.subscriptionType,
            subscriptionStatus: data.subscriptionStatus,
            isYearlySubscription: data.isYearlySubscription || false,
            subscriptionPurchasedAt: data.subscriptionPurchasedAt,
          });
        }
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      setData({
        points: 0,
        premiumFeatures: [],
        hasActiveSubscription: false,
      });
    } finally {
      setLoading(false);
    }
  }, [session?.user]);

  const refreshData = useCallback(async () => {
    await fetchUserData();
  }, [fetchUserData]);

  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  return {
    data,
    loading,
    isAuthenticated: !!session?.user,
    refreshData,
    // Convenience getters
    points: data?.points || 0,
    premiumFeatures: data?.premiumFeatures || [],
    hasActiveSubscription: data?.hasActiveSubscription || false,
    subscriptionType: data?.subscriptionType,
    isYearlySubscription: data?.isYearlySubscription,
  };
}
