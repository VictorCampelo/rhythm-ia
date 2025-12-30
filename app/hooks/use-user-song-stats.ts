import { Music } from '@/lib/types/collections';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';

interface UserSongStats {
  hasPlayed: boolean;
  bestScore: number;
  bestAccuracy: number;
  bestRank: string | null;
  totalPlays: number;
  lastPlayed: Date | null;
}

export function useUserSongStats(songs: Music[]) {
  const { data: session } = useSession();
  const [songStats, setSongStats] = useState<Record<string, UserSongStats>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchUserSongStats = async () => {
      const userId = session?.user?.id;
      if (!userId || songs.length === 0) return;

      setLoading(true);
      try {
        const statsPromises = songs.map(async song => {
          try {
            const res = await fetch(
              `/api/users/${encodeURIComponent(userId)}/song-stats/${encodeURIComponent(song.songId)}`
            );
            if (res.ok) {
              const { success, data } = await res.json();
              if (success && data) {
                return { songId: song.songId, stats: data };
              }
            }
          } catch (error) {
            console.error(
              `Failed to fetch stats for song ${song.songId}:`,
              error
            );
          }
          return { songId: song.songId, stats: null };
        });

        const results = await Promise.all(statsPromises);
        const statsMap = results.reduce(
          (acc, { songId, stats }) => {
            if (stats) {
              acc[songId] = stats;
            }
            return acc;
          },
          {} as Record<string, UserSongStats>
        );

        setSongStats(statsMap);
      } catch (error) {
        console.error('Failed to fetch user song stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserSongStats();
  }, [session, songs]);

  return { songStats, loading, isAuthenticated: !!session?.user };
}
