'use client';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useGameResults } from '@/hooks/use-gam-results';
import { GameResult } from '@/lib/types/collections';
import { useIntl } from '@/providers/IntlProvider';
import { formatDistanceToNow } from 'date-fns';
import { History, Monitor, Play, Smartphone } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import { useSession } from 'next-auth/react';

export function RecentActivity() {
  const { t } = useIntl();
  const { data: session } = useSession();
  const { fetchGameHistory } = useGameResults();
  const [recentGames, setRecentGames] = useState<GameResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const response = await fetchGameHistory('history', 1, 3);
        if (response.success && response.data) {
          const games = Array.isArray(response.data)
            ? response.data
            : response.data.results || [];
          setRecentGames(games);
        }
      } catch (e) {
        console.error('Failed to load recent activity', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [fetchGameHistory]);

  if (loading) {
    return (
      <div className='space-y-3'>
        {[1, 2, 3].map(i => (
          <Skeleton key={i} className='h-16 w-full rounded-2xl bg-white/5' />
        ))}
      </div>
    );
  }

  if (recentGames.length === 0) {
    return (
      <div className='text-center py-8 rounded-2xl bg-white/[0.02] border border-white/5'>
        <History className='w-8 h-8 mx-auto text-slate-600 mb-2' />
        <p className='text-xs text-slate-500 font-bold uppercase tracking-widest'>
          {t('profile.noRecentGames', 'profile')}
        </p>
      </div>
    );
  }

  return (
    <div className='space-y-3'>
      {recentGames.map(game => (
        <div
          key={game.id}
          className='group relative flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] hover:border-indigo-500/30 transition-all duration-300 overflow-hidden'
        >
          <div className='flex items-center gap-4 relative z-10'>
            <div className='p-2.5 rounded-xl bg-slate-900 border border-white/10 group-hover:bg-indigo-500/10 group-hover:border-indigo-500/20 transition-colors'>
              {game.deviceInfo?.isMobile ? (
                <Smartphone className='w-4 h-4 text-emerald-400' />
              ) : (
                <Monitor className='w-4 h-4 text-sky-400' />
              )}
            </div>
            <div className='space-y-0.5'>
              <h4 className='font-black text-xs text-slate-200 truncate max-w-[140px] uppercase tracking-wide'>
                {game.songName}
              </h4>
              <p className='text-[10px] font-bold text-slate-500 uppercase tracking-widest'>
                {formatDistanceToNow(new Date(game.playedAt))}{' '}
                {t('profile.ago', 'profile')} • {game.difficulty}
              </p>
            </div>
          </div>

          <div className='flex items-center gap-6 relative z-10'>
            <div className='text-right'>
              <div className='text-sm font-black text-indigo-400 tabular-nums'>
                {game.score.toLocaleString()}
              </div>
              <div className='text-[9px] font-black text-emerald-400 uppercase tracking-widest'>
                {game.accuracy.toFixed(1)}% ACC
              </div>
            </div>

            <Button
              asChild
              variant='ghost'
              size='sm'
              className='h-9 w-9 p-0 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500 hover:text-white transition-all shadow-lg shadow-indigo-500/10'
            >
              <Link
                href={`/results?resultId=${game.id}`}
                title={t('results.watchReplay', 'results')}
              >
                <Play className='w-3.5 h-3.5 fill-current' />
              </Link>
            </Button>
          </div>

          {/* Glow effect on hover */}
          <div className='absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-indigo-500/[0.02] to-indigo-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000' />
        </div>
      ))}

      <Link
        href={
          session?.user
            ? `/profile/${(session.user as any).id || (session.user as any).userId}`
            : '/songs'
        }
        className='block w-full py-2 text-center text-[9px] font-black uppercase tracking-[0.3em] text-slate-500 hover:text-indigo-400 transition-colors'
      >
        View Full History
      </Link>
    </div>
  );
}
