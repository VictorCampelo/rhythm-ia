'use client';
import { Tabs } from '@/components/ui/tabs';
import { GameResultWithUser } from '@/lib/types/collections';
import { useIntl } from '@/providers/IntlProvider';
import { useEffect, useState } from 'react';
import { CommunityHeader, CommunityStatsSummary } from './CommunityHeader';
import { CommunityMainContent } from './CommunityMainContentList';
import { CommunityResultsLoading } from './CommunityResultsLoading';
import { SongStat } from './SongStat';

export function CommunityResultsContent() {
  const { t } = useIntl();
  const [results, setResults] = useState<GameResultWithUser[]>([]);
  const [leaderboard, setLeaderboard] = useState<GameResultWithUser[]>([]);
  const [songStats, setSongStats] = useState<SongStat[]>([]);
  const [communityStats, setCommunityStats] =
    useState<CommunityStatsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const fetchCommunityData = async () => {
      setLoading(true);
      try {
        const [feedRes, leaderboardRes] = await Promise.all([
          fetch(`/api/community-results?page=${page}`),
          fetch('/api/leaderboard?limit=5'),
        ]);

        const feedResponse = await feedRes.json();
        const leaderboardResponse = await leaderboardRes.json();

        setResults(
          feedResponse.success && Array.isArray(feedResponse.data)
            ? feedResponse.data
            : []
        );

        // Only update these on first load to avoid jumping or unnecessary fetches
        if (page === 1) {
          setLeaderboard(
            leaderboardResponse.success &&
              Array.isArray(leaderboardResponse.data)
              ? leaderboardResponse.data
              : []
          );
        }
      } catch (error) {
        console.error('Failed to fetch community data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCommunityData();
  }, [page]);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [songsRes, statsRes] = await Promise.all([
          fetch('/api/songs-stats'),
          fetch('/api/community-stats'),
        ]);

        if (songsRes.ok) {
          const songsData = await songsRes.json();
          if (songsData.success) setSongStats(songsData.data || []);
        }

        if (statsRes.ok) {
          const statsData = await statsRes.json();
          if (statsData.success) setCommunityStats(statsData.data || null);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      }
    };
    fetchInitialData();
  }, []);

  if (loading) return <CommunityResultsLoading />;

  return (
    <div className='h-[calc(100vh-3.5rem)] overflow-hidden flex flex-col bg-slate-950 text-slate-50 relative'>
      {/* Dynamic Background Elements */}
      <div className='fixed inset-0 z-0 overflow-hidden pointer-events-none'>
        <div className='absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-purple-600/10 rounded-full blur-[120px] animate-pulse' />
        <div className='absolute top-[20%] -right-[5%] w-[35%] h-[35%] bg-indigo-600/10 rounded-full blur-[100px] animate-pulse delay-700' />
        <div className='absolute -bottom-[10%] left-[20%] w-[45%] h-[45%] bg-pink-600/5 rounded-full blur-[130px] animate-pulse delay-1000' />
        <div className='absolute inset-0 bg-[url("https://www.transparenttextures.com/patterns/carbon-fibre.png")] opacity-[0.03] mix-blend-overlay' />
      </div>

      <div className='relative z-10 flex-1 flex flex-col min-h-0'>
        <Tabs defaultValue='feed' className='flex-1 flex flex-col min-h-0'>
          {/* Dashboard Fixed Header Section */}
          <CommunityHeader
            t={t}
            results={results}
            songStats={songStats}
            communityStats={communityStats}
          />

          {/* Scrollable Main Content Container */}
          <CommunityMainContent
            t={t}
            results={results}
            leaderboard={leaderboard}
            loading={loading}
            page={page}
            setPage={setPage}
          ></CommunityMainContent>
        </Tabs>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.02);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(99, 102, 241, 0.2);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(99, 102, 241, 0.4);
        }
      `}</style>
    </div>
  );
}
