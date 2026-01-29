'use client';

import {
  GameResult,
  User,
  UserAchievement,
  UserPoints,
  UserStats,
} from '@/lib/types/collections';
import { useIntl } from '@/providers/IntlProvider';
import { useEffect, useState } from 'react';
import { LoadingProfile } from './components/LoadingProfile';
import { ProfileInfoCard } from './components/ProfileInfoCard';
import { UserAchievements } from './components/UserAchievements';
import { UserPlayStats } from './components/UserPlayStats';
import { UserPointsProgress } from './components/UserPointsProgress';

interface UserProfileClientProps {
  userId: string;
}

export function UserProfileClient({ userId }: UserProfileClientProps) {
  const { t } = useIntl();
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [bestScores, setBestScores] = useState<GameResult[]>([]);
  const [gameHistory, setGameHistory] = useState<GameResult[]>([]);
  const [userAchievements, setUserAchievements] = useState<UserAchievement[]>(
    []
  );
  const [userPoints, setUserPoints] = useState<UserPoints | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleResponse = async <T,>(
      response: Response,
      setter: (data: T) => void,
      extractor: (data: any) => T = data => data
    ) => {
      if (response.ok) {
        const { success, data } = await response.json();
        if (success && data) setter(extractor(data));
      }
    };

    const fetchData = async () => {
      setLoading(true);
      try {
        const [userRes, statsRes, bestScoresRes, historyRes, achievementsRes] =
          await Promise.all([
            fetch(`/api/users/${userId}/info`),
            fetch(`/api/users/${userId}/stats`),
            fetch(`/api/users/${userId}/best-scores`),
            fetch(`/api/users/${userId}/history`),
            fetch(`/api/users/${userId}/achievements`),
          ]);

        await handleResponse(userRes, setUser);
        await handleResponse(statsRes, setStats);
        await handleResponse(
          bestScoresRes,
          setBestScores,
          data => data.results || []
        );
        await handleResponse(
          historyRes,
          setGameHistory,
          data => data.results || []
        );
        await handleResponse(
          achievementsRes,
          (data: any) => {
            setUserAchievements(data.achievements || []);
            setUserPoints(data.points);
          },
          (data: any) => data
        );
      } catch (error) {
        console.error('Failed to fetch user profile data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [userId]);

  if (loading) {
    return <LoadingProfile />;
  }

  if (!user) {
    return (
      <div className='text-center p-6 sm:p-8'>
        {t('profile.userNotFound', 'profile')}
      </div>
    );
  }

  return (
    <div className='container mx-auto p-4 sm:p-6 lg:p-8'>
      <ProfileInfoCard user={user} />

      <UserPlayStats t={t} stats={stats} length={userAchievements.length} />

      <UserPointsProgress
        t={t}
        userAchievements={userAchievements}
        userPoints={userPoints}
      />

      <UserAchievements
        t={t}
        bestScores={bestScores}
        gameHistory={gameHistory}
        userAchievements={userAchievements}
      />
    </div>
  );
}
