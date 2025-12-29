'use client';

import { useState, useEffect, useMemo } from 'react';
import { GameResultWithUser, Music } from '@/lib/types/collections';
import { TopPlayersCards } from './components/TopPlayersCards';
import { LeaderboardFilters } from './components/LeaderboardFilters';
import { LeaderboardTable } from './components/LeaderboardTable';
import { usePreloadUserImages } from '@/hooks/use-preload-user-images';
import { useMusicImageCache } from '@/hooks/use-music-image-cache';
import { useIntl } from '@/providers/IntlProvider';

export function LeaderboardClient() {
  const { t } = useIntl();
  const [songs, setSongs] = useState<Music[]>([]);
  const [selectedSong, setSelectedSong] = useState('global');
  const [leaderboard, setLeaderboard] = useState<GameResultWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<string>('all_time');
  const [platform, setPlatform] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const fetchMusic = async () => {
      try {
        const response = await fetch('/api/musics');
        const data = await response.json();
        if (Array.isArray(data)) {
          setSongs(data);
        } else {
          console.error('Failed to fetch music or received invalid data:', data);
          setSongs([]);
        }
      } catch (error) {
        console.error('Failed to fetch music:', error);
        setSongs([]);
      }
    };
    fetchMusic();
  }, []);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      const url =
        selectedSong === 'global'
          ? `/api/leaderboard?period=${period}&platform=${platform}&page=${page}`
          : `/api/leaderboard/${selectedSong}?period=${period}&platform=${platform}&page=${page}`;

      try {
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setLeaderboard(data.leaderboard || []);
        setTotalPages(data.totalPages || 1);
      } catch (error) {
        console.error('Failed to fetch leaderboard:', error);
        setLeaderboard([]);
        setTotalPages(1);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, [selectedSong, period, platform, page]);

  const currentSong = useMemo(
    () => (Array.isArray(songs) ? songs.find(s => s.songId === selectedSong) : undefined),
    [songs, selectedSong]
  );

  usePreloadUserImages(leaderboard);
  useMusicImageCache(songs);

  const handleSongChange = (value: string) => {
    setSelectedSong(value);
    setPage(1);
  };

  const handlePeriodChange = (value: string) => {
    setPeriod(value);
    setPage(1);
  };

  const handlePlatformChange = (value: string) => {
    setPlatform(value);
    setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  return (
    <div className='w-full max-w-4xl mx-auto p-4'>
      <div className='flex justify-between items-center mb-6'>
        <h1 className='text-4xl font-bold'>
          {t('leaderboards.title', 'leaderboards')}
        </h1>
        {currentSong && (
          <div className='text-right'>
            <h2 className='text-2xl font-semibold'>{currentSong.title}</h2>
            <p className='text-lg text-gray-400'>{currentSong.artist}</p>
          </div>
        )}
      </div>

      <TopPlayersCards leaderboard={leaderboard} loading={loading} />


      <div className='mt-8'>
        <LeaderboardFilters
          songs={songs}
          selectedSong={selectedSong}
          period={period}
          platform={platform}
          onSongChange={handleSongChange}
          onPeriodChange={handlePeriodChange}
          onPlatformChange={handlePlatformChange}
        />

        <LeaderboardTable
          leaderboard={leaderboard}
          loading={loading}
          page={page}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      </div>
    </div>
  );
}
