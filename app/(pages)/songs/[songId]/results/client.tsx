'use client';

import { MusicMasteryDisplay } from '@/(pages)/songs/[songId]/results/components/MusicMasteryDisplay';
import { ShareDialog } from '@/(pages)/songs/[songId]/results/components/ShareDialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GameResultWithUser, Music } from '@/lib/types/collections';
import { useIntl } from '@/providers/IntlProvider';
import {
  ChevronUp,
  Flame,
  Medal,
  Share2,
  Star,
  Target,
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
          className={`w-10 h-10 flex items-center justify-center rounded-full font-bold text-lg border ${
            colors[rank as keyof typeof colors]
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
      className={`flex items-center p-3 rounded-lg transition-all duration-300 ${
        isCurrentUser
          ? 'bg-purple-500/20 scale-105 border-2 border-purple-400 shadow-lg shadow-purple-500/20'
          : 'bg-slate-800/50 hover:bg-slate-800/80'
      }`}
    >
      <RankBadge rank={rank} />
      <div className='flex-1 ml-4'>
        <p
          className={`font-bold ${
            isCurrentUser ? 'text-white' : 'text-slate-200'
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
            <Star size={12} /> {result.notes.good ?? 0}
          </div>
          <div className='flex items-center gap-1 text-red-400'>
            <X size={12} /> {result.notes.miss ?? 0}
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
          const { success, data } = await response.json();
          if (success && data) {
            setLeaderboard(Array.isArray(data) ? data : []);
          }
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
    <div className='relative min-h-screen text-white overflow-hidden'>
      {song && (
        <>
          <div className='absolute inset-0 w-full h-full -z-10'>
            <Image
              src={song.imageUrl}
              alt='Song artwork background'
              fill
              className='object-cover blur-3xl scale-125'
              priority
            />
            <div className='absolute inset-0 bg-slate-900/80' />
          </div>
        </>
      )}

      <div className='relative p-4 sm:p-6 md:p-8'>
        <div className='max-w-4xl mx-auto'>
          {song && (
            <header className='flex flex-col md:flex-row gap-6 items-center mb-8'>
              <Image
                src={song.imageUrl}
                alt={song.title}
                width={160}
                height={160}
                className='rounded-lg object-cover shadow-2xl shadow-purple-500/20 border-4 border-slate-700'
                priority
              />
              <div className='text-center md:text-left'>
                <p className='text-sm font-semibold text-purple-300'>
                  {t('header.ranking', 'songResults')}
                </p>
                <h1 className='text-4xl lg:text-5xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mt-1'>
                  {song.title}
                </h1>
                <p className='text-lg text-slate-300 mt-2'>{song.artist}</p>
              </div>
            </header>
          )}

          {userBest && userRank && (
            <Card className='mb-8 p-4 bg-gradient-to-r from-purple-600/30 to-pink-600/30 backdrop-blur-sm border-2 border-purple-400/50 shadow-lg shadow-purple-500/10'>
              <CardHeader className='flex flex-row items-center justify-between pb-2'>
                <div className='flex items-center gap-3'>
                  <User size={20} className='text-purple-300' />
                  <CardTitle className='text-lg text-white'>
                    {t('userScore.title', 'songResults')}
                  </CardTitle>
                </div>
                <Button
                  variant='outline'
                  size='sm'
                  className='bg-transparent text-white border-white/50 hover:bg-white/10 hover:text-white'
                  onClick={() => setShareDialogOpen(true)}
                >
                  <Share2 size={16} className='mr-2' />
                  {t('userScore.share', 'songResults')}
                </Button>
              </CardHeader>
              <CardContent className='grid grid-cols-2 md:grid-cols-4 gap-4 items-center pt-4'>
                <div className='text-center'>
                  <p className='text-3xl font-bold text-white'>
                    {userBest.score.toLocaleString()}
                  </p>
                  <p className='text-sm text-slate-300'>
                    {t('userScore.score', 'songResults')}
                  </p>
                </div>
                <div className='text-center'>
                  <p className='text-3xl font-bold text-white'>#{userRank}</p>
                  <p className='text-sm text-slate-300'>
                    {t('userScore.rank', 'songResults')}
                  </p>
                </div>
                <div className='text-center'>
                  <p className='text-3xl font-bold text-white'>
                    {getRank(userBest.score, userBest.accuracy).rank}
                  </p>
                  <p className='text-sm text-slate-300'>
                    {t('userScore.classification', 'songResults')}
                  </p>
                </div>

                {scoreToBeat ? (
                  <div className='text-center bg-slate-900/50 p-3 rounded-lg'>
                    <p className='text-sm text-slate-300'>
                      {t('userScore.nextTarget', 'songResults')}
                    </p>
                    <div className='flex items-center justify-center gap-2 font-bold text-xl text-yellow-300'>
                      <ChevronUp size={20} /> {scoreToBeat.toLocaleString()}
                    </div>
                  </div>
                ) : (
                  <div className='text-center bg-slate-900/50 p-3 rounded-lg'>
                    <p className='text-lg font-bold text-yellow-300'>
                      {t('userScore.youAreTop', 'songResults')}
                    </p>
                    <p className='text-xs text-slate-400'>
                      {t('userScore.rank1', 'songResults')}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          <div className='grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8'>
            <div>
              <h2 className='text-2xl font-bold mb-4 text-white'>
                {t('leaderboard.title', 'songResults')}
              </h2>
              <Leaderboard leaderboard={leaderboard} loading={loading} t={t} />
            </div>
            <div>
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
