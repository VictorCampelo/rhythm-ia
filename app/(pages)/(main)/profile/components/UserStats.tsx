'use client';
import { UserStats as UserStatsType } from '@/lib/types/collections';
import { useIntl } from '@/providers/IntlProvider';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';

export function UserStats() {
  const { t } = useIntl();
  const { data: session } = useSession();
  const [stats, setStats] = useState<UserStatsType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session?.user?.email) {
      fetchUserStats();
    }
  }, [session]);

  const fetchUserStats = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/user-stats');
      if (response.ok) {
        const { success, data } = await response.json();
        if (success && data) {
          setStats(data);
        } else {
          setStats(null);
        }
      } else {
        // Handle case where user has played no games yet and has no stats doc
        setStats(null);
      }
    } catch (error) {
      console.error('Error fetching user stats:', error);
      setStats(null);
    } finally {
      setLoading(false);
    }
  };

  if (!session?.user) {
    return (
      <p className='text-muted-foreground'>
        {t('profile.signInToViewStats', 'profile')}
      </p>
    );
  }

  if (loading) {
    return (
      <div className='space-y-4'>
        {/* Skeleton loaders */}
        <div className='grid grid-cols-2 gap-4'>
          <div className='h-20 bg-muted/50 rounded-lg animate-pulse'></div>
          <div className='h-20 bg-muted/50 rounded-lg animate-pulse'></div>
          <div className='h-20 bg-muted/50 rounded-lg animate-pulse'></div>
          <div className='h-20 bg-muted/50 rounded-lg animate-pulse'></div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className='text-center p-8 bg-muted/50 rounded-lg'>
        <p className='text-muted-foreground'>
          {t('profile.playGameForStats', 'profile')}
        </p>
      </div>
    );
  }

  return (
    <div className='space-y-4'>
      <div className='grid grid-cols-2 gap-4'>
        <div className='text-center p-4 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-lg'>
          <div className='text-2xl font-bold text-purple-400'>
            {stats.totalGamesPlayed}
          </div>
          <div className='text-sm text-muted-foreground'>
            {t('profile.gamesPlayed', 'profile')}
          </div>
        </div>
        <div className='text-center p-4 bg-gradient-to-br from-pink-500/10 to-orange-500/10 rounded-lg'>
          <div className='text-2xl font-bold text-pink-400'>
            {stats.bestScore.toLocaleString()}
          </div>
          <div className='text-sm text-muted-foreground'>
            {t('profile.bestScore', 'profile')}
          </div>
        </div>
        <div className='text-center p-4 bg-gradient-to-br from-orange-500/10 to-yellow-500/10 rounded-lg'>
          <div className='text-2xl font-bold text-orange-400'>
            {stats.avgAccuracy.toFixed(1)}%
          </div>
          <div className='text-sm text-muted-foreground'>
            {t('profile.avgAccuracy', 'profile')}
          </div>
        </div>
        <div className='text-center p-4 bg-gradient-to-br from-yellow-500/10 to-green-500/10 rounded-lg'>
          <div className='text-2xl font-bold text-yellow-400'>
            {stats.maxCombo}
          </div>
          <div className='text-sm text-muted-foreground'>
            {t('profile.maxCombo', 'profile')}
          </div>
        </div>
      </div>

      {stats.totalGamesPlayed > 0 && (
        <div className='grid grid-cols-2 gap-4'>
          <div className='text-center p-3 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-lg'>
            <div className='text-lg font-bold text-blue-400'>
              {stats.webGames}
            </div>
            <div className='text-xs text-muted-foreground'>
              {t('profile.webGames', 'profile')}
            </div>
          </div>
          <div className='text-center p-3 bg-gradient-to-br from-green-500/10 to-blue-500/10 rounded-lg'>
            <div className='text-lg font-bold text-green-400'>
              {stats.mobileGames}
            </div>
            <div className='text-xs text-muted-foreground'>
              {t('profile.mobileGames', 'profile')}
            </div>
          </div>
        </div>
      )}

      {stats.favoriteDevice && (
        <div className='text-center p-3 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-lg'>
          <div className='text-sm font-medium text-indigo-400'>
            {t('profile.favoriteDevice', 'profile')}
          </div>
          <div className='text-xs text-muted-foreground'>
            {stats.favoriteDevice}
          </div>
        </div>
      )}
    </div>
  );
}
