import {
  Achievement,
  UserAchievement,
  UserPoints,
} from '@/lib/types/collections';
import { useSession } from 'next-auth/react';
import { useCallback, useEffect, useState } from 'react';

interface UseAchievementsReturn {
  achievements: Achievement[];
  userAchievements: UserAchievement[];
  userPoints: UserPoints | null;
  loading: boolean;
  isAuthenticated: boolean;
  refreshAchievements: () => Promise<void>;
}

export function useAchievements(): UseAchievementsReturn {
  const { data: session } = useSession();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [userAchievements, setUserAchievements] = useState<UserAchievement[]>(
    []
  );
  const [userPoints, setUserPoints] = useState<UserPoints | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchAchievements = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/achievements');
      if (response.ok) {
        const { success, data } = await response.json();
        if (success && data) {
          setAchievements(Array.isArray(data) ? data : []);
        }
      }
    } catch (error) {
      console.error('Error fetching achievements:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserAchievements = useCallback(async () => {
    if (!session?.user) return;

    setLoading(true);
    try {
      const response = await fetch('/api/user-achievements');
      if (response.ok) {
        const { success, data } = await response.json();
        if (success && data) {
          setUserAchievements(data.achievements || []);
          setUserPoints(data.points);
        }
      }
    } catch (error) {
      console.error('Error fetching user achievements:', error);
    } finally {
      setLoading(false);
    }
  }, [session]);

  const refreshAchievements = async () => {
    await Promise.all([fetchAchievements(), fetchUserAchievements()]);
  };

  useEffect(() => {
    fetchAchievements();
  }, []);

  useEffect(() => {
    if (session?.user) {
      fetchUserAchievements();
    } else {
      setUserAchievements([]);
      setUserPoints(null);
    }
  }, [session?.user, fetchUserAchievements]);

  return {
    achievements,
    userAchievements,
    userPoints,
    loading,
    isAuthenticated: !!session?.user,
    refreshAchievements,
  };
}
