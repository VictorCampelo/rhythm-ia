import { UserStats } from '@/lib/types/collections';
import { useSession } from 'next-auth/react';
import { useCallback, useEffect, useState } from 'react';

export function useUserStats() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchStats = useCallback(async () => {
    if (!session?.user) return;

    setLoading(true);
    try {
      const response = await fetch('/api/user-stats');
      if (response.ok) {
        const { success, data } = await response.json();
        if (success) {
          setStats(data);
        }
      }
    } catch (error) {
      console.error('Error fetching user stats:', error);
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return {
    stats,
    loading,
    refreshStats: fetchStats,
    isAuthenticated: !!session?.user,
  };
}
