'use client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { GameResultWithUser } from '@/lib/types/collections';
import { useIntl } from '@/providers/IntlProvider';
import { Flame, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CommunityResultCard } from './CommunityResultCard';
import { CommunityResultsLoading } from './CommunityResultsLoading';
import { CommunityStats } from './CommunityStats';
import FameHall from './FameHall';
import { SongStat } from './SongStat';
import { SongStatsCard } from './SongStatsCard';

export function CommunityResultsContent() {
  const { t } = useIntl();
  const [results, setResults] = useState<GameResultWithUser[]>([]);
  const [leaderboard, setLeaderboard] = useState<GameResultWithUser[]>([]);
  const [songStats, setSongStats] = useState<SongStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const fetchCommunityData = async () => {
      setLoading(true);
      try {
        const [feedRes, leaderboardRes, songsStatsRes] = await Promise.all([
          fetch('/api/community-results'),
          fetch('/api/leaderboard?limit=5'),
          fetch('/api/songs-stats'),
        ]);

        const feedResponse = await feedRes.json();
        const leaderboardResponse = await leaderboardRes.json();
        const songsStatsResponse = await songsStatsRes.json();

        setResults(
          feedResponse.success && Array.isArray(feedResponse.data)
            ? feedResponse.data
            : []
        );
        setLeaderboard(
          leaderboardResponse.success && Array.isArray(leaderboardResponse.data)
            ? leaderboardResponse.data
            : []
        );
        setSongStats(
          songsStatsResponse.success && Array.isArray(songsStatsResponse.data)
            ? songsStatsResponse.data
            : []
        );
      } catch (error) {
        console.error('Failed to fetch community data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCommunityData();
  }, []);

  if (loading) return <CommunityResultsLoading />;

  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 relative overflow-x-hidden'>
      <div className='absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-slate-900/50 to-slate-900'></div>
      <div className='absolute top-0 left-1/4 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl animate-pulse'></div>
      <div className='absolute bottom-0 right-1/4 w-72 h-72 bg-pink-500/10 rounded-full blur-3xl animate-pulse delay-1000'></div>

      <div className='relative max-w-7xl mx-auto p-4 sm:p-6 md:p-8'>
        <header className='text-center mb-8 sm:mb-12 px-2 min-w-0'>
          <div className='flex items-center justify-center gap-2 sm:gap-4 mb-4 sm:mb-6'>
            <div className='relative flex-shrink-0'>
              <div className='p-3 sm:p-4 rounded-full bg-gradient-to-br from-purple-500/30 via-pink-500/30 to-purple-500/30 shadow-2xl shadow-purple-500/25'>
                <Users className='w-8 h-8 sm:w-12 sm:h-12 text-purple-400' />
              </div>
              <div className='absolute -top-1 -right-1 sm:-top-2 sm:-right-2 w-4 h-4 sm:w-6 sm:h-6 bg-green-400 rounded-full animate-bounce flex items-center justify-center'>
                <div className='w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-900 rounded-full'></div>
              </div>
            </div>
          </div>
          <h1 className='text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent mb-3 sm:mb-4 drop-shadow-2xl break-words'>
            {t('community.title', 'community')}
          </h1>
          <p className='text-base sm:text-lg md:text-xl text-gray-300 font-medium break-words px-1'>
            {t('community.subtitle', 'community')}
          </p>
          <div className='flex items-center justify-center gap-2 mt-3 sm:mt-4 flex-wrap'>
            <Flame className='w-4 h-4 sm:w-5 sm:h-5 text-orange-400 flex-shrink-0' />
            <span className='text-purple-300 font-bold text-sm sm:text-base'>
              {t('community.liveFeed', 'community')}
            </span>
            <Flame className='w-4 h-4 sm:w-5 sm:h-5 text-orange-400 flex-shrink-0' />
          </div>
        </header>

        <div className='grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 min-w-0'>
          <div className='lg:col-span-2 space-y-4 sm:space-y-6 min-w-0'>
            <div className='min-w-0'>
              <div className='flex items-center justify-between gap-2 mb-4 sm:mb-6 flex-wrap'>
                <h2 className='text-xl sm:text-2xl font-black text-white flex items-center gap-2 sm:gap-3 min-w-0 truncate'>
                  <div className='w-2 h-2 bg-green-400 rounded-full animate-pulse flex-shrink-0'></div>
                  <span className='truncate'>
                    {t('community.communityFeed', 'community')}
                  </span>
                </h2>
                <Badge className='bg-gradient-to-r from-purple-600/30 to-pink-600/30 text-purple-200 border border-purple-400/50 px-2 sm:px-3 py-1 text-xs sm:text-sm flex-shrink-0 whitespace-nowrap'>
                  {results.length}{' '}
                  {t('community.recentActivities', 'community')}
                </Badge>
              </div>
              <div className='space-y-6'>
                {results.map((result, index) => (
                  <CommunityResultCard
                    key={
                      result.id ||
                      `${result.userId}-${result.playedAt}-${index}`
                    }
                    result={result}
                  />
                ))}
              </div>
              <div className='flex justify-between items-center gap-2 mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-slate-700/50 flex-wrap'>
                <Button
                  onClick={() => setPage(prev => Math.max(prev - 1, 1))}
                  disabled={page === 1}
                  variant='outline'
                  className='border-2 border-purple-500/50 text-purple-300 hover:bg-purple-900/50 font-bold px-3 sm:px-6 py-2 sm:py-3 disabled:opacity-50 text-sm sm:text-base flex-1 sm:flex-initial min-w-0'
                >
                  ←{' '}
                  <span className='hidden sm:inline'>
                    {t('community.previous', 'community')}
                  </span>
                </Button>
                <div className='flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-slate-700/50 rounded-full border border-slate-600 flex-shrink-0'>
                  <span className='text-xs sm:text-sm text-gray-300 font-bold'>
                    {t('community.page', 'community')}
                  </span>
                  <span className='text-base sm:text-lg text-purple-300 font-black'>
                    {page}
                  </span>
                </div>
                <Button
                  onClick={() => setPage(prev => prev + 1)}
                  variant='outline'
                  className='border-2 border-purple-500/50 text-purple-300 hover:bg-purple-900/50 font-bold px-3 sm:px-6 py-2 sm:py-3 text-sm sm:text-base flex-1 sm:flex-initial min-w-0'
                >
                  {t('community.next', 'community')} →
                </Button>
              </div>
            </div>
          </div>

          <div className='lg:col-span-1 space-y-4 sm:space-y-6 min-w-0'>
            <CommunityStats />

            <FameHall leaderboard={leaderboard} />

            <SongStatsCard stats={songStats} />
          </div>
        </div>
      </div>
    </div>
  );
}
