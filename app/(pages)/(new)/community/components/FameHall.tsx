import { Award, Crown, Medal, Trophy } from 'lucide-react';
import React from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useIntl } from '@/providers/IntlProvider';

interface FameHallProps {
  leaderboard?: any[];
}

const FameHall: React.FC<FameHallProps> = ({ leaderboard = [] }) => {
  const { t } = useIntl();
  return (
    <Card className='bg-slate-800/40 border border-slate-700/50'>
      <CardHeader className='pb-2'>
        <CardTitle className='flex items-center gap-2 text-sm text-yellow-300 font-semibold'>
          <Trophy className='text-yellow-400 w-4 h-4 flex-shrink-0' />
          <span className='truncate'>
            {t('community.hallOfFame', 'community')}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className='space-y-1.5 px-3'>
        {leaderboard && leaderboard.length > 0 ? (
          leaderboard.slice(0, 5).map((result, i) => (
            <div
              key={result.id || `leaderboard-${i}`}
              className='flex items-center p-2 rounded-lg hover:bg-slate-700/30 transition-colors group'
            >
              <div className='w-7 h-7 rounded-lg bg-gradient-to-br from-purple-600/30 to-pink-600/30 flex items-center justify-center mr-2 border border-purple-500/30 flex-shrink-0'>
                {(() => {
                  if (i === 0)
                    return (
                      <Crown className='w-3.5 h-3.5 text-yellow-400' />
                    );
                  if (i === 1)
                    return (
                      <Medal className='w-3.5 h-3.5 text-gray-300' />
                    );
                  if (i === 2)
                    return (
                      <Award className='w-3.5 h-3.5 text-amber-400' />
                    );
                  return (
                    <span className='text-xs font-bold text-purple-200'>
                      #{i + 1}
                    </span>
                  );
                })()}
              </div>
              <div className='flex-1 min-w-0 overflow-hidden'>
                <p className='font-semibold text-xs text-purple-200 group-hover:text-purple-100 truncate'>
                  {result.user?.name || t('community.unknownUser', 'community')}
                </p>
                <span className='text-xs text-gray-400'>
                  {result.totalGames || 0} {t('community.games', 'community')}
                </span>
              </div>
              <div className='text-right flex-shrink-0 ml-2'>
                <div className='text-sm font-black text-yellow-300'>
                  {result.score ? result.score.toLocaleString() : '0'}
                </div>
                <div className='text-xs text-gray-400'>
                  {t('community.points', 'community')}
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className='text-gray-400 text-center text-xs py-3'>
            {t('community.noRanking', 'community')}
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default FameHall;
