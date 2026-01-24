'use client';

import { GameResultWithUser } from '@/lib/types/collections';
import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import { FileMusic, Music, UploadCloud, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ExperimentalTwoColumnLayout } from '../experimental/components/ExperimentalTwoColumnLayout';
import { CommunityResultCard } from './components/CommunityResultCard';
import { CommunityResultsLoading } from './components/CommunityResultsLoading';
import { CommunityStats } from './components/CommunityStats';
import FameHall from './components/FameHall';
import { SongStat } from './components/SongStat';
import { SongStatsCard } from './components/SongStatsCard';

export default function CommunityPage() {
  const router = useRouter();
  const { t } = useIntl();
  const [results, setResults] = useState<GameResultWithUser[]>([]);
  const [leaderboard, setLeaderboard] = useState<GameResultWithUser[]>([]);
  const [songStats, setSongStats] = useState<SongStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [volume, setVolume] = useState(1);

  const menuItems = [
    {
      id: 'library',
      label: t('tabs.library.label', 'songs'),
      icon: Music,
      href: '/experimental',
      disabled: false,
    },
    {
      id: 'community',
      label: t('tabs.community.label', 'songs'),
      icon: Users,
      href: '/community',
      disabled: false,
    },
    {
      id: 'community-gallery',
      label: t('tabs.communityGallery.label', 'Community Music'),
      icon: Users,
      href: '/community-gallery',
      disabled: false,
    },
    {
      id: 'uploads',
      label: t('tabs.uploads.label', 'songs'),
      icon: UploadCloud,
      href: '/upload-experimental',
      disabled: false,
    },
    {
      id: 'collection',
      label: t('tabs.collection.label', 'songs'),
      icon: FileMusic,
      href: '/collection-experimental',
      disabled: false,
    },
  ];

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

  // Left Panel Content - Community Feed
  const leftPanelContent = (
    <div className='flex-1 overflow-y-auto min-h-0 scrollbar-thin scrollbar-thumb-purple-500/20 scrollbar-track-transparent'>
      {loading ? (
        <div className='p-4'>
          <CommunityResultsLoading />
        </div>
      ) : (
        <div className='space-y-4 p-4 md:p-5'>
          {/* Page Title */}
          <div className='mb-4 pb-4 border-b border-purple-500/10'>
            <div className='flex items-center gap-2 mb-2'>
              <div className='p-2 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30'>
                <Users className='w-5 h-5 text-purple-300' />
              </div>
              <h1 className='text-2xl sm:text-3xl md:text-4xl font-black bg-gradient-to-r from-purple-300 via-pink-300 to-purple-300 bg-clip-text text-transparent'>
                {t('community.title', 'community')}
              </h1>
            </div>
            <div className='flex items-center gap-1.5'>
              <div className='w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse flex-shrink-0'></div>
              <span className='text-sm text-purple-300 font-semibold'>
                {t('community.liveFeed', 'community')}
              </span>
            </div>
          </div>

          {/* Feed Header */}
          <div className='flex items-center justify-between mb-4 pb-3 border-b border-purple-500/10'>
            <div className='flex items-center gap-2'>
              <div className='w-2 h-2 bg-green-400 rounded-full animate-pulse'></div>
              <h2 className='text-lg md:text-xl font-bold text-white'>
                {t('community.communityFeed', 'community')}
              </h2>
            </div>
            <div className='px-3 py-1 bg-purple-500/10 border border-purple-500/20 rounded-full'>
              <span className='text-xs text-purple-300 font-semibold'>
                {results.length}
              </span>
            </div>
          </div>

          {/* Results Feed */}
          <div className='space-y-3'>
            {results.map((result, index) => (
              <motion.div
                key={
                  result.id || `${result.userId}-${result.playedAt}-${index}`
                }
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.3 }}
              >
                <CommunityResultCard result={result} />
              </motion.div>
            ))}
          </div>

          {results.length === 0 && !loading && (
            <div className='text-center py-12'>
              <div className='w-16 h-16 rounded-full bg-purple-500/10 flex items-center justify-center mx-auto mb-3'>
                <Users className='w-8 h-8 text-purple-400' />
              </div>
              <p className='text-slate-400 text-sm'>
                {t('community.noRanking', 'community')}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );

  // Right Panel Content - Stats and Sidebar
  const rightPanelContent = (
    <div className='flex flex-col gap-3 p-3 md:p-4 h-full overflow-y-auto scrollbar-thin scrollbar-thumb-purple-500/20 scrollbar-track-transparent'>
      {loading ? (
        <div className='space-y-3'>
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className='h-40 bg-slate-800/30 rounded-lg animate-pulse border border-slate-700/30'
            />
          ))}
        </div>
      ) : (
        <>
          <CommunityStats />
          <FameHall leaderboard={leaderboard} />
          <SongStatsCard stats={songStats} />
        </>
      )}
    </div>
  );

  return (
    <ExperimentalTwoColumnLayout
      leftPanelHeader={null}
      leftPanelContent={leftPanelContent}
      leftPanelWidth='md:w-[65%] lg:w-[70%]'
      rightPanelContent={rightPanelContent}
      headerGradient='from-purple-500/10 via-pink-500/5 to-purple-500/10'
      showFloatingElements={true}
      volume={volume}
      onVolumeChange={setVolume}
      menuItems={menuItems}
    />
  );
}
