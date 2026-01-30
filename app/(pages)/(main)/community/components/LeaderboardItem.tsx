import { GameResultWithUser } from '@/lib/types/collections';
import { useIntl } from '@/providers/IntlProvider';
import { Clock, Crown, Target, Trophy, Zap } from 'lucide-react';

interface LeaderboardItemProps {
  result: GameResultWithUser;
  rank: number;
}

const getRank = (
  score: number,
  accuracy: number
): { rank: string; color: string; bgColor: string } => {
  if (accuracy === 100 && score > 100000)
    return {
      rank: 'S+',
      color: 'text-yellow-400',
      bgColor: 'bg-gradient-to-br from-yellow-500/30 to-yellow-600/30',
    };
  if (accuracy > 98 && score > 90000)
    return {
      rank: 'S',
      color: 'text-yellow-400',
      bgColor: 'bg-gradient-to-br from-yellow-500/20 to-yellow-600/20',
    };
  if (accuracy > 95 && score > 75000)
    return {
      rank: 'A',
      color: 'text-green-400',
      bgColor: 'bg-gradient-to-br from-green-500/20 to-green-600/20',
    };
  if (accuracy > 90 && score > 50000)
    return {
      rank: 'B',
      color: 'text-blue-400',
      bgColor: 'bg-gradient-to-br from-blue-500/20 to-blue-600/20',
    };
  if (accuracy > 80 && score > 25000)
    return {
      rank: 'C',
      color: 'text-orange-400',
      bgColor: 'bg-gradient-to-br from-orange-500/20 to-orange-600/20',
    };
  if (accuracy > 70)
    return {
      rank: 'D',
      color: 'text-purple-400',
      bgColor: 'bg-gradient-to-br from-purple-500/20 to-purple-600/20',
    };
  return {
    rank: 'E',
    color: 'text-gray-400',
    bgColor: 'bg-gradient-to-br from-gray-500/20 to-gray-600/20',
  };
};

export function LeaderboardItem({ result, rank }: LeaderboardItemProps) {
  const { t } = useIntl();
  const rankInfo = getRank(result.score, result.accuracy);

  // Determine medal icon based on rank
  const getMedalIcon = () => {
    if (rank === 1) return <Crown className='w-4 h-4 text-yellow-400' />;
    if (rank === 2) return <Trophy className='w-4 h-4 text-gray-300' />;
    if (rank === 3) return <Zap className='w-4 h-4 text-amber-400' />;
    return <Target className='w-4 h-4 text-purple-400' />;
  };

  // Format duration if available
  const formattedDuration = result.duration
    ? `${Math.floor(result.duration / 60)}:${(result.duration % 60)
        .toString()
        .padStart(2, '0')}`
    : null;

  return (
    <div className='flex items-center justify-between gap-2 p-2 sm:p-3 bg-slate-700/20 rounded-lg border border-slate-600/30 hover:bg-slate-700/30 transition-colors min-w-0 overflow-hidden'>
      <div className='flex items-center gap-2 sm:gap-3 min-w-0 flex-1'>
        <div className='flex items-center gap-1 flex-shrink-0'>
          {getMedalIcon()}
          <span className={`font-bold text-xs sm:text-sm ${rankInfo.color}`}>
            #{rank}
          </span>
        </div>
        <div className='min-w-0 flex-1 overflow-hidden'>
          <div className='flex items-center gap-1.5 sm:gap-2 flex-wrap'>
            <span
              className='font-medium text-white text-xs sm:text-sm truncate min-w-0'
              title={result.user?.name || t('community.user', 'community')}
            >
              {result.user?.name || t('community.user', 'community')}
            </span>
            <span
              className={`text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 rounded-full flex-shrink-0 ${rankInfo.bgColor} ${rankInfo.color}`}
            >
              {rankInfo.rank}
            </span>
          </div>
          <div
            className='text-[10px] sm:text-xs text-gray-400 truncate min-w-0'
            title={result.songName}
          >
            {result.songName}
          </div>
        </div>
      </div>
      <div className='text-right flex-shrink-0'>
        <div className='font-bold text-white'>
          {result.score.toLocaleString()}
        </div>
        <div className='text-xs text-gray-400 flex items-center justify-end gap-1'>
          {formattedDuration && <Clock className='w-3 h-3' />}
          {formattedDuration
            ? formattedDuration
            : `${result.accuracy.toFixed(1)}%`}
        </div>
      </div>
    </div>
  );
}
