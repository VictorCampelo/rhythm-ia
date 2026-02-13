import { useSession } from 'next-auth/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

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
  const [loading, setLoading] = useState(true);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const fetchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastFetchTimeRef = useRef<number>(0);
  const FETCH_DEBOUNCE_MS = 2000;

  // Stabilize session reference to prevent unnecessary re-renders
  const stableSession = useMemo(() => {
    if (!session?.user) return null;
    return {
      user: {
        id: session.user.id,
        email: session.user.email,
        name: session.user.name,
        image: session.user.image,
      },
    };
  }, [session?.user?.id, session?.user?.email]);

  const fetchUserData = useCallback(async () => {
    if (!stableSession?.user) {
      setData(null);
      setLoading(false);
      setIsInitialLoad(false);
      return;
    }

    const now = Date.now();
    const timeSinceLastFetch = now - lastFetchTimeRef.current;

    if (timeSinceLastFetch < FETCH_DEBOUNCE_MS) {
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
          lastFetchTimeRef.current = now;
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
      if (isInitialLoad) {
        setIsInitialLoad(false);
      }
    }
  }, [stableSession?.user, isInitialLoad]);

  const refreshData = useCallback(async () => {
    await fetchUserData();
  }, [fetchUserData]);

  useEffect(() => {
    if (fetchTimeoutRef.current) {
      clearTimeout(fetchTimeoutRef.current);
    }

    fetchTimeoutRef.current = setTimeout(() => {
      fetchUserData();
    }, 500);

    return () => {
      if (fetchTimeoutRef.current) {
        clearTimeout(fetchTimeoutRef.current);
      }
    };
  }, [fetchUserData]);

  return {
    data,
    loading,
    isAuthenticated: !!stableSession?.user,
    refreshData,
    // Convenience getters
    points: data?.points || 0,
    premiumFeatures: data?.premiumFeatures || [],
    hasActiveSubscription: data?.hasActiveSubscription || false,
    subscriptionType: data?.subscriptionType,
    isYearlySubscription: data?.isYearlySubscription,
  };
}
