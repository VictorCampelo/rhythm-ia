import { GameResultWithUser } from '@/lib/types/collections';
import { CachedAvatar } from '@/components/ui/cached-avatar';
import { Crown, Medal, Award } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { useIntl } from '@/providers/IntlProvider';

interface TopPlayersCardsProps {
  leaderboard: GameResultWithUser[];
  loading: boolean;
}

export function TopPlayersCards({
  leaderboard,
  loading,
}: TopPlayersCardsProps) {
  const { t } = useIntl();
  const topThree = leaderboard.slice(0, 3);

  const getTrophyIcon = (rank: number) => {
    if (rank === 0)
      return <Crown className='w-8 h-8 text-yellow-400 -rotate-12' />;
    if (rank === 1) return <Medal className='w-8 h-8 text-gray-300' />;
    if (rank === 2) return <Award className='w-8 h-8 text-yellow-600' />;
    return <span className='text-2xl font-bold'>{rank + 1}</span>;
  };

  if (loading) {
    return (
      <div className='grid grid-cols-1 md:grid-cols-3 gap-4 mb-8'>
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className='h-40 w-full' />
        ))}
      </div>
    );
  }

  if (topThree.length === 0) {
    return (
      <div className='text-center py-8 mb-8'>
        <p className='text-gray-400 text-lg'>
          {t('leaderboards.noTopPlayers', 'leaderboards')}
        </p>
        <p className='text-gray-500 text-sm mt-2'>
          {t('leaderboards.beFirst', 'leaderboards')}
        </p>
      </div>
    );
  }

  return (
    <div className='grid grid-cols-1 md:grid-cols-3 gap-4 mb-8'>
      {topThree.map((player, i) => (
        <div
          key={`${player.userId}-${player.id}-${i}`}
          className={`p-4 rounded-lg shadow-lg text-center ${
            i === 0
              ? 'bg-yellow-500/20 border-2 border-yellow-400'
              : i === 1
                ? 'bg-gray-400/20 border-2 border-gray-300'
                : 'bg-yellow-700/20 border-2 border-yellow-600'
          }`}
        >
          <div className='flex justify-center mb-2'>{getTrophyIcon(i)}</div>
          <CachedAvatar
            src={player.user?.image}
            alt={player.user?.name}
            fallback={player.user?.name?.[0]}
            size='xl'
            className='mx-auto mb-2 border-4 border-white/20'
          />
          <Link
            href={`/profile/${player.user?.id || player.userId}`}
            className='font-bold text-lg hover:underline'
          >
            {player.user?.name}
          </Link>
          <p className='text-xl font-semibold'>{player.score}</p>
        </div>
      ))}
    </div>
  );
}
