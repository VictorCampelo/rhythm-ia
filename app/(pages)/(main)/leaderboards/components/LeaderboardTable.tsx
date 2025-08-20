import { GameResultWithUser } from '@/lib/types/collections';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { CachedAvatar } from '@/components/ui/cached-avatar';
import { Crown, Medal, Award } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { useIntl } from '@/providers/IntlProvider';

interface LeaderboardTableProps {
  leaderboard: GameResultWithUser[];
  loading: boolean;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function LeaderboardTable({
  leaderboard,
  loading,
  page,
  totalPages,
  onPageChange,
}: LeaderboardTableProps) {
  const { t } = useIntl();
  const getRankIcon = (rank: number) => {
    if (rank === 0) return <Crown className='w-5 h-5 text-yellow-400' />;
    if (rank === 1) return <Medal className='w-5 h-5 text-gray-300' />;
    if (rank === 2) return <Award className='w-5 h-5 text-yellow-600' />;
    return <span className='text-lg font-bold'>{rank + 1}</span>;
  };

  if (loading) {
    return (
      <div className='space-y-4'>
        {Array.from({ length: 10 }).map((_, i) => (
          <Skeleton key={i} className='h-12 w-full' />
        ))}
      </div>
    );
  }

  if (leaderboard.length === 0) {
    return (
      <div className='text-center py-8'>
        <p className='text-gray-400 text-lg'>
          {t('leaderboards.noResults', 'leaderboards')}
        </p>
        <p className='text-gray-500 text-sm mt-2'>
          {t('leaderboards.adjustFilters', 'leaderboards')}
        </p>
      </div>
    );
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('leaderboards.rank', 'leaderboards')}</TableHead>
            <TableHead>{t('leaderboards.player', 'leaderboards')}</TableHead>
            <TableHead>{t('leaderboards.score', 'leaderboards')}</TableHead>
            <TableHead>{t('leaderboards.accuracy', 'leaderboards')}</TableHead>
            <TableHead>{t('leaderboards.maxCombo', 'leaderboards')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {leaderboard.map((player, i) => (
            <TableRow key={`${player.userId}-${player.id}-${i}`}>
              <TableCell>
                <div className='flex items-center justify-center'>
                  {getRankIcon(i)}
                </div>
              </TableCell>
              <TableCell>
                <Link
                  href={`/profile/${player.user?.id || player.userId}`}
                  className='flex items-center gap-2 hover:underline'
                >
                  <CachedAvatar
                    src={player.user?.image}
                    alt={player.user?.name}
                    fallback={player.user?.name?.[0]}
                    size='sm'
                  />
                  {player.user?.name}
                </Link>
              </TableCell>
              <TableCell>{player.score}</TableCell>
              <TableCell>{player.accuracy.toFixed(2)}%</TableCell>
              <TableCell>{player.maxCombo}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <div className='flex justify-center mt-4'>
        <button
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page === 1}
          className='px-4 py-2 rounded-md bg-gray-700 disabled:opacity-50'
        >
          {t('leaderboards.previous', 'leaderboards')}
        </button>
        <span className='px-4 py-2'>
          {t('leaderboards.page', 'leaderboards')} {page}{' '}
          {t('leaderboards.of', 'leaderboards')} {totalPages}
        </span>
        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages}
          className='px-4 py-2 rounded-md bg-gray-700 disabled:opacity-50'
        >
          {t('leaderboards.next', 'leaderboards')}
        </button>
      </div>
    </>
  );
}
