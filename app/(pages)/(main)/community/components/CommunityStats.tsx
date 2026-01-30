'use client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useIntl } from '@/providers/IntlProvider';
import { BarChart2, Users } from 'lucide-react';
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
              todayGames: data.todayStats?.games || 0,
              avgAccuracy: data.todayStats?.avgAccuracy || 0,
              todaySRanks: data.todayStats?.sRanks || 0,
              hasData: data.totalUsers > 0,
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
      <Card className='bg-gradient-to-br from-slate-800/60 via-slate-800/40 to-purple-900/20 border border-slate-700/50 overflow-hidden min-w-0'>
        <CardHeader className='p-3 sm:p-6'>
          <CardTitle className='flex items-center gap-2 text-purple-300 text-base sm:text-lg truncate min-w-0'>
            <Users className='text-purple-400 flex-shrink-0 w-4 h-4 sm:w-5 sm:h-5' />
            <span className='truncate'>
              {t('community.communityStats', 'community')}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className='p-3 sm:p-6 pt-0 min-w-0'>
          <div className='grid grid-cols-2 gap-2 sm:gap-4 min-w-0'>
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className='text-center p-2 sm:p-3 rounded-lg bg-slate-700/30 animate-pulse min-w-0 overflow-hidden'
              >
                <div className='h-6 sm:h-8 bg-slate-600/50 rounded mb-2'></div>
                <div className='h-3 sm:h-4 bg-slate-600/50 rounded'></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!stats || !stats.hasData) {
    return (
      <Card className='bg-gradient-to-br from-slate-800/60 via-slate-800/40 to-purple-900/20 border border-slate-700/50 overflow-hidden min-w-0'>
        <CardHeader className='p-3 sm:p-6'>
          <CardTitle className='flex items-center gap-2 text-purple-300 text-base sm:text-lg truncate min-w-0'>
            <Users className='text-purple-400 flex-shrink-0 w-4 h-4 sm:w-5 sm:h-5' />
            <span className='truncate'>
              {t('community.communityStats', 'community')}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className='p-3 sm:p-6 pt-0 min-w-0'>
          <div className='text-center py-6 sm:py-8'>
            <p className='text-gray-400 text-xs sm:text-sm break-words'>
              {t('community.statsUnavailable', 'community')}
            </p>
            <p className='text-gray-500 text-[10px] sm:text-xs mt-1 break-words'>
              {t('community.startPlaying', 'community')}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className='relative bg-slate-900/40 border border-white/5 rounded-3xl overflow-hidden backdrop-blur-md shadow-2xl'>
      <div className='absolute -top-12 -right-12 w-24 h-24 bg-indigo-500/10 rounded-full blur-[40px]' />

      <CardHeader className='p-6 pb-2'>
        <CardTitle className='flex items-center gap-3 text-white'>
          <div className='p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20'>
            <BarChart2 className='w-5 h-5 text-indigo-400' />
          </div>
          <span className='text-lg font-black tracking-tight'>
            {t('community.communityStats', 'community')}
          </span>
        </CardTitle>
      </CardHeader>

      <CardContent className='p-6'>
        <CommunityResultsStats
          t={t}
          stats={stats}
          formatNumber={formatNumber}
        />
      </CardContent>
    </Card>
  );
};
