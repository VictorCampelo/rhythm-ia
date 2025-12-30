import { useSession } from 'next-auth/react';
import { useCallback, useState } from 'react';
import { GameResult } from '../lib/types/collections';

export function useGameResults() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);

  const saveGameResult = useCallback(
    async (gameData: Omit<GameResult, 'id' | 'userId' | 'createdAt'>) => {
      if (!session?.user?.email) {
        console.warn('User not authenticated, skipping save game result');
        return null;
      }

      setLoading(true);
      try {
        const response = await fetch('/api/game-results', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(gameData),
        });

        if (!response.ok) {
          throw new Error('Failed to save game result');
        }

        return await response.json();
      } finally {
        setLoading(false);
      }
    },
    [session?.user?.email]
  );

  const fetchGameHistory = useCallback(
    async (type: 'history' | 'best' = 'history', page = 1, limit = 5) => {
      if (!session?.user?.email) {
        console.warn('User not authenticated, returning empty history');
        return { data: [], total: 0, pages: 0 };
      }

      setHistoryLoading(true);
      try {
        const response = await fetch(
          `/api/game-results?type=${type}&limit=${limit}&page=${page}`
        );
        if (!response.ok) {
          throw new Error('Failed to fetch game history');
        }

        return await response.json();
      } finally {
        setHistoryLoading(false);
      }
    },
    [session?.user?.email]
  );

  const fetchLeaderboard = useCallback(async (limit = 10) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/leaderboard?limit=${limit}`);
      if (!response.ok) {
        throw new Error('Failed to fetch leaderboard');
      }

      return await response.json();
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    saveGameResult,
    fetchGameHistory,
    fetchLeaderboard,
    loading,
    historyLoading,
    isAuthenticated: !!session?.user,
  };
}
