'use client';

import { MusicMasteryDisplay } from '@/(pages)/songs/[songId]/results/components/MusicMasteryDisplay';
import { ShareDialog } from '@/(pages)/songs/[songId]/results/components/ShareDialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GameResultWithUser, Music } from '@/lib/types/collections';
import { useIntl } from '@/providers/IntlProvider';
import {
  ChevronUp,
  Crown,
  Flame,
  Medal,
  Share2,
  Star,
  Target,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { useEffect, useState } from 'react';

const getRank = (
  score: number,
  accuracy: number
): { rank: string; color: string } => {
  if (accuracy === 100 && score > 100000)
    return { rank: 'S+', color: 'text-yellow-400' };
  if (accuracy > 98 && score > 90000)
    return { rank: 'S', color: 'text-yellow-400' };
  if (accuracy > 95 && score > 75000)
    return { rank: 'A', color: 'text-green-400' };
  if (accuracy > 90 && score > 50000)
    return { rank: 'B', color: 'text-blue-400' };
  return { rank: 'C', color: 'text-orange-400' };
};

const LeaderboardItem = ({
  result,
  rank,
  t,
}: {
  result: GameResultWithUser;
  rank: number;
  t: (key: string, namespace?: string) => string;
}) => {
  const rankInfo = getRank(result.score, result.accuracy);
  const { data: session } = useSession();
  const isCurrentUser =
    session?.user && (session.user as any).id === result.userId;

  const RankBadge = ({ rank }: { rank: number }) => {
    if (rank <= 3) {
      const colors = {
        1: 'bg-yellow-500/20 text-yellow-300 border-yellow-400/50',
        2: 'bg-slate-400/20 text-slate-200 border-slate-300/50',
        3: 'bg-orange-600/20 text-orange-400 border-orange-500/50',
      };
      return (
        <div
          className={`w-10 h-10 flex items-center justify-center rounded-full font-bold text-lg border ${colors[rank as keyof typeof colors]
            }`}
        >
          <Medal className='w-6 h-6' />
        </div>
      );
    }
    return (
      <div className='w-10 h-10 flex items-center justify-center text-slate-400 font-bold text-lg'>
        #{rank}
      </div>
    );
  };

  return (
    <div
      className={`flex items-center p-3 rounded-lg transition-all duration-300 ${isCurrentUser
        ? 'bg-purple-500/20 scale-105 border-2 border-purple-400 shadow-lg shadow-purple-500/20'
        : 'bg-slate-800/50 hover:bg-slate-800/80'
        }`}
    >
      <RankBadge rank={rank} />
      <div className='flex-1 ml-4'>
        <p
          className={`font-bold ${isCurrentUser ? 'text-white' : 'text-slate-200'
            }`}
        >
          {result.user?.name || t('leaderboard.unknownUser', 'songResults')}
        </p>
        <div className='flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400 mt-1'>
          <div className='flex items-center gap-1'>
            <Flame size={12} className='text-red-400' /> {result.maxCombo}x
          </div>
          <div className='flex items-center gap-1'>
            <Target size={12} className='text-blue-400' />{' '}
            {result.accuracy.toFixed(1)}%
          </div>
          <div className='flex items-center gap-1 text-green-400'>
            <Star size={12} /> {result.notes.good ?? 0} {t('stats.goodNotes', 'songResults')}
          </div>
          <div className='flex items-center gap-1 text-red-400'>
            <X size={12} /> {result.notes.miss ?? 0} {t('stats.missNotes', 'songResults')}
          </div>
        </div>
      </div>
      <div className={`text-3xl font-black ${rankInfo.color} mr-4`}>
        {rankInfo.rank}
      </div>
      <div className='text-xl font-bold text-white w-24 text-right'>
        {result.score.toLocaleString()}
      </div>
    </div>
  );
};

const Leaderboard = ({
  leaderboard,
  loading,
  t,
}: {
  leaderboard: GameResultWithUser[];
  loading: boolean;
  t: (key: string, namespace?: string) => string;
}) => {
  if (loading) {
    return (
      <div className='space-y-3'>
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className='h-20 bg-slate-800/50 rounded-lg animate-pulse'
          />
        ))}
      </div>
    );
  }

  return (
    <div className='space-y-3'>
      {leaderboard.map((result, i) => (
        <LeaderboardItem key={result.id} result={result} rank={i + 1} t={t} />
      ))}
    </div>
  );
};

export function SongResultsContent({ song }: { song: Music }) {
  const [leaderboard, setLeaderboard] = useState<GameResultWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [isShareDialogOpen, setShareDialogOpen] = useState(false);
  const { data: session } = useSession();
  const { t } = useIntl();

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/leaderboard/${song.songId}`);
        if (response.ok) {
          const data = await response.json();
          // A API retorna {leaderboard: [...], totalPages: 1}
          setLeaderboard(Array.isArray(data.leaderboard) ? data.leaderboard : []);
        }
      } catch (error) {
        console.error('Failed to fetch leaderboard', error);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, [song.songId]);

  const userId = (session?.user as any)?.id;
  const userBest = userId
    ? (leaderboard.find(r => r.userId === userId) ?? null)
    : null;
  const userRank = userBest
    ? leaderboard.findIndex(r => r.id === userBest.id) + 1
    : null;
  const scoreToBeat =
    userRank && userRank > 1 ? leaderboard[userRank - 2].score : null;
  return (
    <div className='relative min-h-screen text-white overflow-x-hidden'>
      {song && (
        <>
          <div className='fixed inset-0 w-full h-full -z-10'>
            <Image
              src={song.imageUrl}
              alt='Song artwork background'
              fill
              className='object-cover blur-3xl scale-125 opacity-60'
              priority
            />
            <div className='absolute inset-0 bg-gradient-to-br from-slate-950/95 via-purple-950/90 to-slate-950/95' />
            <div className='absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-500/10 via-transparent to-transparent' />
          </div>
        </>
      )}

      <div className='relative p-4 sm:p-6 md:p-8 pb-20'>
        <div className='max-w-5xl mx-auto'>
          {song && (
            <header className='flex flex-col md:flex-row gap-8 items-center mb-10'>
              <div className='relative group'>
                <div className='absolute -inset-2 bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 rounded-2xl blur-xl opacity-50 group-hover:opacity-75 transition-all duration-500 animate-pulse' />
                <Image
                  src={song.imageUrl}
                  alt={song.title}
                  width={180}
                  height={180}
                  className='relative rounded-xl object-cover shadow-2xl shadow-purple-500/30 border-2 border-purple-400/30 transition-transform duration-300 group-hover:scale-105'
                  priority
                />
              </div>
              <div className='text-center md:text-left flex-1'>
                <div className='inline-flex items-center gap-2 px-3 py-1 bg-purple-500/20 border border-purple-400/30 rounded-full mb-3'>
                  <Trophy size={14} className='text-purple-400' />
                  <span className='text-xs font-semibold text-purple-300 uppercase tracking-wider'>
                    {t('header.ranking', 'songResults')}
                  </span>
                </div>
                <h1 className='text-4xl lg:text-6xl font-black bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent mt-1 leading-tight'>
                  {song.title}
                </h1>
                <p className='text-xl text-slate-300/90 mt-3 font-medium'>{song.artist}</p>
              </div>
            </header>
          )}

          {userBest && userRank && (
            <div className='relative mb-10'>
              <div className='absolute -inset-1 bg-gradient-to-r from-purple-600/50 via-pink-600/50 to-cyan-600/50 rounded-2xl blur-lg opacity-60' />
              <Card className='relative p-6 bg-slate-900/80 backdrop-blur-xl border border-purple-400/30 rounded-2xl shadow-2xl shadow-purple-500/20'>
                <CardHeader className='flex flex-row items-center justify-between pb-4 px-0 pt-0'>
                  <div className='flex items-center gap-4'>
                    <div className='w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/30'>
                      <User size={24} className='text-white' />
                    </div>
                    <div>
                      <CardTitle className='text-xl font-bold text-white'>
                        {t('userScore.title', 'songResults')}
                      </CardTitle>
                      <p className='text-sm text-slate-400'>{t('userScore.subtitle', 'songResults')}</p>
                    </div>
                  </div>
                  <Button
                    variant='outline'
                    size='sm'
                    className='bg-white/5 text-white border-white/20 hover:bg-white/15 hover:border-purple-400/50 hover:text-purple-200 transition-all duration-300 rounded-xl px-4'
                    onClick={() => setShareDialogOpen(true)}
                  >
                    <Share2 size={16} className='mr-2' />
                    {t('userScore.share', 'songResults')}
                  </Button>
                </CardHeader>
                <CardContent className='grid grid-cols-2 md:grid-cols-4 gap-6 items-stretch pt-4 px-0 pb-0'>
                  <div className='bg-gradient-to-br from-purple-500/20 to-purple-600/10 border border-purple-400/20 rounded-xl p-4 text-center hover:border-purple-400/40 transition-all duration-300'>
                    <p className='text-4xl font-black text-white mb-1'>
                      {userBest.score.toLocaleString()}
                    </p>
                    <p className='text-sm text-purple-300 font-medium'>
                      {t('userScore.score', 'songResults')}
                    </p>
                  </div>
                  <div className='bg-gradient-to-br from-pink-500/20 to-pink-600/10 border border-pink-400/20 rounded-xl p-4 text-center hover:border-pink-400/40 transition-all duration-300'>
                    <p className='text-4xl font-black text-white mb-1'>#{userRank}</p>
                    <p className='text-sm text-pink-300 font-medium'>
                      {t('userScore.rank', 'songResults')}
                    </p>
                  </div>
                  <div className='bg-gradient-to-br from-cyan-500/20 to-cyan-600/10 border border-cyan-400/20 rounded-xl p-4 text-center hover:border-cyan-400/40 transition-all duration-300'>
                    <p className={`text-4xl font-black mb-1 ${getRank(userBest.score, userBest.accuracy).color}`}>
                      {getRank(userBest.score, userBest.accuracy).rank}
                    </p>
                    <p className='text-sm text-cyan-300 font-medium'>
                      {t('userScore.classification', 'songResults')}
                    </p>
                  </div>

                  {scoreToBeat ? (
                    <div className='bg-gradient-to-br from-yellow-500/20 to-orange-600/10 border border-yellow-400/20 rounded-xl p-4 text-center hover:border-yellow-400/40 transition-all duration-300'>
                      <p className='text-sm text-yellow-300/80 mb-1'>
                        {t('userScore.nextTarget', 'songResults')}
                      </p>
                      <div className='flex items-center justify-center gap-1 font-black text-2xl text-yellow-300'>
                        <ChevronUp size={24} className='animate-bounce' /> {scoreToBeat.toLocaleString()}
                      </div>
                    </div>
                  ) : (
                    <div className='bg-gradient-to-br from-yellow-500/30 to-orange-600/20 border border-yellow-400/30 rounded-xl p-4 text-center'>
                      <div className='flex items-center justify-center mb-1'>
                        <Crown size={28} className='text-yellow-400 animate-pulse' />
                      </div>
                      <p className='text-lg font-bold text-yellow-300'>
                        {t('userScore.youAreTop', 'songResults')}
                      </p>
                      <p className='text-xs text-yellow-400/70'>
                        {t('userScore.rank1', 'songResults')}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          <div className='grid grid-cols-1 lg:grid-cols-5 gap-8'>
            <div className='lg:col-span-3'>
              <div className='flex items-center gap-3 mb-6'>
                <div className='w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/30'>
                  <Trophy size={20} className='text-white' />
                </div>
                <h2 className='text-2xl font-bold text-white'>
                  {t('leaderboard.title', 'songResults')}
                </h2>
              </div>
              <div className='bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-4 shadow-xl'>
                <Leaderboard leaderboard={leaderboard} loading={loading} t={t} />
              </div>
            </div>
            <div className='lg:col-span-2'>
              <MusicMasteryDisplay songId={song.songId} songName={song.title} />
            </div>
          </div>
        </div>
      </div>
      <ShareDialog
        open={isShareDialogOpen}
        onOpenChange={setShareDialogOpen}
        result={userBest}
        rank={userRank}
      />
    </div>
  );
}

export function SongResultsLoading() {
  return (
    <div className='min-h-screen bg-slate-900 p-8'>
      <div className='max-w-4xl mx-auto'>
        <div className='flex items-center gap-6 mb-8'>
          <div className='w-40 h-40 bg-slate-800 rounded-lg animate-pulse' />
          <div className='flex-1 space-y-4'>
            <div className='w-1/3 h-4 bg-slate-800 rounded animate-pulse' />
            <div className='w-2/3 h-10 bg-slate-800 rounded animate-pulse' />
            <div className='w-1/2 h-6 bg-slate-800 rounded animate-pulse' />
          </div>
        </div>
        <div className='space-y-3'>
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className='h-20 bg-slate-800/50 rounded-lg animate-pulse'
            />
          ))}
        </div>
      </div>
    </div>
  );
}
