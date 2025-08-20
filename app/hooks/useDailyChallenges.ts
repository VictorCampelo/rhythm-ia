import { useSession } from 'next-auth/react';
import { useState, useEffect, useCallback } from 'react';
import { DailyChallenge, UserDailyChallenge } from '@/lib/types/collections';

interface UseDailyChallengesReturn {
  todayChallenge: DailyChallenge | null;
  userChallenge: UserDailyChallenge | null;
  loading: boolean;
  isAuthenticated: boolean;
  refreshChallenges: () => Promise<void>;
}

export function useDailyChallenges(): UseDailyChallengesReturn {
  const { data: session } = useSession();
  const [todayChallenge, setTodayChallenge] = useState<DailyChallenge | null>(
    null
  );
  const [userChallenge, setUserChallenge] = useState<UserDailyChallenge | null>(
    null
  );
  const [loading, setLoading] = useState(false);

  const fetchDailyChallenges = useCallback(async () => {
    if (!session?.user) return;

    setLoading(true);
    try {
      const response = await fetch('/api/daily-challenges');
      if (response.ok) {
        const data = await response.json();
        setTodayChallenge(data.todayChallenge);
        setUserChallenge(data.userChallenge);
      }
    } catch (error) {
      console.error('Error fetching daily challenges:', error);
    } finally {
      setLoading(false);
    }
  }, [session]);

  const refreshChallenges = async () => {
    await fetchDailyChallenges();
  };

  useEffect(() => {
    if (session?.user) {
      fetchDailyChallenges();
    } else {
      setTodayChallenge(null);
      setUserChallenge(null);
    }
  }, [session?.user, fetchDailyChallenges]);

  return {
    todayChallenge,
    userChallenge,
    loading,
    isAuthenticated: !!session?.user,
    refreshChallenges,
  };
}
