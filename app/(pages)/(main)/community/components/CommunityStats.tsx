'use client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useIntl } from '@/providers/IntlProvider';
import { Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CommunityResultsStats } from './CommunityResultsStats';

export const CommunityStats = () => {
  const { t } = useIntl();
  const [stats, setStats] = useState<{
    totalUsers: number;
    todayGames: number;
    avgAccuracy: number;
    todaySRanks: number;
    hasData: boolean;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/community-stats');
        if (response.ok) {
          const { success, data } = await response.json();
          if (success && data) {
            // Mapear a estrutura da API para a estrutura esperada pelo componente
            const mappedStats = {
              totalUsers: data.totalUsers || 0,
              todayGames: data.recentActivity?.results || 0,
              avgAccuracy: 0,
              todaySRanks: 0,
              hasData: data.totalUsers > 0 || data.recentActivity?.results > 0,
            };
            setStats(mappedStats);
          }
        }
      } catch (error) {
        console.error('Error fetching community stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  if (loading) {
    return (
      <Card className='bg-gradient-to-br from-slate-800/60 via-slate-800/40 to-purple-900/20 border border-slate-700/50'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2 text-purple-300'>
            <Users className='text-purple-400' />
            {t('community.communityStats', 'community')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='grid grid-cols-2 gap-4'>
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className='text-center p-3 rounded-lg bg-slate-700/30 animate-pulse'
              >
                <div className='h-8 bg-slate-600/50 rounded mb-2'></div>
                <div className='h-4 bg-slate-600/50 rounded'></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!stats || !stats.hasData) {
    return (
      <Card className='bg-gradient-to-br from-slate-800/60 via-slate-800/40 to-purple-900/20 border border-slate-700/50'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2 text-purple-300'>
            <Users className='text-purple-400' />
            {t('community.communityStats', 'community')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='text-center py-8'>
            <p className='text-gray-400 text-sm'>
              {t('community.statsUnavailable', 'community')}
            </p>
            <p className='text-gray-500 text-xs mt-1'>
              {t('community.startPlaying', 'community')}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className='bg-gradient-to-br from-slate-800/60 via-slate-800/40 to-purple-900/20 border border-slate-700/50'>
      <CardHeader>
        <CardTitle className='flex items-center gap-2 text-purple-300'>
          <Users className='text-purple-400' />
          {t('community.communityStats', 'community')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <CommunityResultsStats
          t={t}
          stats={stats}
          formatNumber={formatNumber}
        ></CommunityResultsStats>
      </CardContent>
    </Card>
  );
};
