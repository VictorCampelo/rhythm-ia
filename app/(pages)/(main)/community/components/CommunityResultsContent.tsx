'use client';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GameResultWithUser } from '@/lib/types/collections';
import { useIntl } from '@/providers/IntlProvider';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  Clock,
  Play,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { CommunityResultCard } from './CommunityResultCard';
import { CommunityResultsLoading } from './CommunityResultsLoading';
import { CommunityStats } from './CommunityStats';
import FameHall from './FameHall';

export function CommunityResultsContent() {
  const { t } = useIntl();
  const [results, setResults] = useState<GameResultWithUser[]>([]);
  const [leaderboard, setLeaderboard] = useState<GameResultWithUser[]>([]);
  const [songStats, setSongStats] = useState<any[]>([]);
  const [communityStats, setCommunityStats] = useState<any>(null);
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
          <div className='shrink-0 p-4 sm:p-6 pb-2 space-y-4'>
            <div className='flex flex-col lg:flex-row items-center justify-between gap-6'>
              {/* Header Info */}
              <div className='flex items-center gap-4'>
                <div className='p-2.5 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/20 shadow-lg shadow-indigo-500/10'>
                  <Users className='w-6 h-6 text-indigo-400' />
                </div>
                <div>
                  <h1 className='text-xl sm:text-2xl font-black tracking-tightest uppercase text-white'>
                    {t('community.community', 'community')}
                  </h1>
                  <div className='flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest'>
                    <div className='w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse' />
                    {results.length > 0
                      ? `${results.length} ${t('community.realTimeActivities', 'community')}`
                      : t('community.connectingFeed', 'community')}
                  </div>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className='w-full lg:w-max'>
                <TabsList className='grid grid-cols-2 w-full lg:w-[320px] h-11 bg-slate-900/60 border border-white/10 backdrop-blur-xl p-1 rounded-xl ring-1 ring-white/5'>
                  <TabsTrigger
                    value='feed'
                    className='text-[10px] font-black uppercase tracking-widest rounded-lg transition-all data-[state=active]:bg-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-indigo-500/20'
                  >
                    {t('community.feed', 'community')}
                  </TabsTrigger>
                  <TabsTrigger
                    value='rankings'
                    className='text-[10px] font-black uppercase tracking-widest rounded-lg transition-all data-[state=active]:bg-purple-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-purple-500/20'
                  >
                    {t('community.rankings', 'community')}
                  </TabsTrigger>
                </TabsList>
              </div>

              {/* Quick Stats Summary */}
              <div className='hidden xl:flex items-center gap-6 px-6 py-2.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl'>
                <div className='flex items-center gap-3 pr-6 border-r border-white/10'>
                  <div className='p-1.5 rounded-lg bg-indigo-500/10'>
                    <Users className='w-3.5 h-3.5 text-indigo-400' />
                  </div>
                  <div className='flex flex-col'>
                    <span className='text-xs font-black text-white leading-none'>
                      {communityStats?.totalUsers >= 1000
                        ? `${(communityStats.totalUsers / 1000).toFixed(1)}K+`
                        : communityStats?.totalUsers || '...'}
                    </span>
                    <span className='text-[8px] font-black text-slate-500 uppercase tracking-tighter'>
                      {t('community.players', 'community')}
                    </span>
                  </div>
                </div>
                <div className='flex items-center gap-3'>
                  <div className='p-1.5 rounded-lg bg-emerald-500/10'>
                    <TrendingUp className='w-3.5 h-3.5 text-emerald-400' />
                  </div>
                  <div className='flex flex-col'>
                    <span className='text-xs font-black text-white leading-none'>
                      {communityStats?.totalResults >= 1000
                        ? `${(communityStats.totalResults / 1000).toFixed(1)}K+`
                        : communityStats?.totalResults || '...'}
                    </span>
                    <span className='text-[8px] font-black text-slate-500 uppercase tracking-tighter'>
                      {t('community.matches', 'community')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Dashboard Sub-strip: Stats & Trending Horizontal */}
            <div className='flex flex-col md:flex-row items-stretch md:items-center gap-3'>
              {/* Community Stats Badges */}
              <div className='flex items-center gap-2 overflow-x-auto scrollbar-hide py-1 pr-4 border-r border-white/5'>
                {[
                  {
                    label: t('community.averageAccuracy', 'community'),
                    value: communityStats?.todayStats?.avgAccuracy
                      ? `${communityStats.todayStats.avgAccuracy}%`
                      : '...',
                    icon: BarChart3,
                    color: 'text-emerald-400',
                    bg: 'bg-emerald-500/10',
                  },
                  {
                    label: t('community.todaySRanks', 'community'),
                    value: communityStats?.todayStats?.sRanks ?? '...',
                    icon: Sparkles,
                    color: 'text-yellow-400',
                    bg: 'bg-yellow-500/10',
                  },
                  {
                    label: t('community.activeNow', 'community'),
                    value: communityStats?.todayStats?.activeNow ?? '...',
                    icon: Users,
                    color: 'text-blue-400',
                    bg: 'bg-blue-500/10',
                  },
                ].map(stat => (
                  <div
                    key={stat.label}
                    className='flex-shrink-0 flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors'
                  >
                    <stat.icon className={`w-3 h-3 ${stat.color}`} />
                    <div className='flex flex-col'>
                      <span className='text-[10px] font-black text-white leading-none'>
                        {stat.value}
                      </span>
                      <span className='text-[7px] font-bold text-slate-500 uppercase tracking-widest'>
                        {stat.label}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Trending Songs Chips */}
              <div className='flex-1 flex items-center gap-3 overflow-hidden bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 backdrop-blur-md'>
                <div className='flex items-center gap-2 shrink-0 border-r border-white/10 pr-3'>
                  <TrendingUp className='w-3.5 h-3.5 text-pink-400' />
                  <span className='text-[8px] font-black text-slate-500 uppercase tracking-widest'>
                    {t('community.trending', 'community')}
                  </span>
                </div>
                <div className='p-1.5 flex items-center gap-4 overflow-x-auto scrollbar-hide w-full'>
                  {songStats.slice(0, 4).map(song => (
                    <div
                      key={song._id}
                      className='flex-shrink-0 flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-white/5 transition-colors cursor-default group'
                    >
                      <div className='w-5 h-5 rounded-md bg-pink-500/10 border border-pink-500/20 flex items-center justify-center shrink-0'>
                        <Play className='w-2.5 h-2.5 text-pink-400 group-hover:scale-110 transition-transform' />
                      </div>
                      <span className='text-[10px] font-black text-slate-300 group-hover:text-pink-300 transition-colors truncate max-w-[120px]'>
                        {song._id}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Scrollable Main Content Container */}
          <div className='flex-1 overflow-y-auto custom-scrollbar'>
            <div className='p-4 sm:p-6 lg:p-8 max-w-[1800px] mx-auto w-full'>
              <TabsContent
                value='feed'
                className='m-0 space-y-8 focus-visible:outline-none'
              >
                {/* Results Grid */}
                <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'>
                  <AnimatePresence mode='popLayout'>
                    {results.map((result, index) => (
                      <motion.div
                        key={
                          result.id ||
                          `${result.userId}-${result.playedAt}-${index}`
                        }
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: index * 0.03 }}
                      >
                        <CommunityResultCard result={result} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {results.length === 0 && !loading && (
                  <div className='text-center py-24 px-6 rounded-3xl bg-white/5 border border-white/5 backdrop-blur-md'>
                    <div className='w-16 h-16 rounded-3xl bg-indigo-500/20 flex items-center justify-center mx-auto mb-6 border border-indigo-500/20'>
                      <Clock className='w-8 h-8 text-indigo-400' />
                    </div>
                    <h3 className='text-xl font-black text-white mb-2 uppercase tracking-tight'>
                      {t('community.emptyForNow', 'community')}
                    </h3>
                    <p className='text-slate-500 font-bold'>
                      {t('community.noResults', 'community')}
                    </p>
                  </div>
                )}

                {/* Pagination (Integrated in Scrollable Area) */}
                <div className='flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md max-w-xl mx-auto'>
                  <Button
                    onClick={() => {
                      setPage(prev => Math.max(prev - 1, 1));
                    }}
                    disabled={page === 1}
                    variant='ghost'
                    className='h-12 px-6 font-black text-slate-400 hover:text-white hover:bg-white/5 disabled:opacity-30 text-xs uppercase tracking-widest transition-all'
                  >
                    ← {t('community.previous', 'community')}
                  </Button>

                  <div className='flex items-center gap-4 bg-slate-950/50 px-5 py-2.5 rounded-xl ring-1 ring-white/10 shadow-inner'>
                    <div className='flex flex-col items-center'>
                      <span className='text-[8px] font-black text-slate-600 uppercase tracking-tighter leading-none mb-1'>
                        {t('community.page', 'community')}
                      </span>
                      <span className='text-xl font-black text-indigo-400 leading-none'>
                        {page}
                      </span>
                    </div>
                  </div>

                  <Button
                    onClick={() => {
                      setPage(prev => prev + 1);
                    }}
                    variant='ghost'
                    disabled={results.length < 20}
                    className='h-12 px-6 font-black text-slate-400 hover:text-white hover:bg-white/5 disabled:opacity-30 text-xs uppercase tracking-widest transition-all'
                  >
                    {t('community.next', 'community')} →
                  </Button>
                </div>
              </TabsContent>

              <TabsContent
                value='rankings'
                className='m-0 space-y-8 focus-visible:outline-none'
              >
                <div className='grid grid-cols-1 lg:grid-cols-12 gap-8 items-start'>
                  <div className='lg:col-span-4 space-y-8'>
                    <div className='sticky top-0'>
                      <CommunityStats />
                    </div>
                  </div>
                  <div className='lg:col-span-8'>
                    <FameHall leaderboard={leaderboard} />
                  </div>
                </div>
              </TabsContent>
            </div>
          </div>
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
