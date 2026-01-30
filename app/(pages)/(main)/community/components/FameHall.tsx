import { Award, Crown, Medal, Trophy } from 'lucide-react';
import React from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../../../../components/ui/card';
import { useIntl } from '../../../../providers/IntlProvider';

interface FameHallProps {
  leaderboard?: any[];
}

const FameHall: React.FC<FameHallProps> = ({ leaderboard = [] }) => {
  const { t } = useIntl();
  return (
    <Card className='bg-gradient-to-br from-slate-800/60 via-slate-800/40 to-purple-900/20 border border-slate-700/50 overflow-hidden min-w-0'>
      <CardHeader className='pb-2 sm:pb-3 p-3 sm:p-6'>
        <CardTitle className='flex items-center gap-2 text-purple-300 text-base sm:text-lg min-w-0'>
          <Trophy className='text-yellow-400 w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0' />
          <span className='truncate'>
            {t('community.hallOfFame', 'community')}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className='space-y-2 px-3 sm:px-6 pb-3 sm:pb-6 min-w-0'>
        {leaderboard && leaderboard.length > 0 ? (
          leaderboard.slice(0, 5).map((result, i) => (
            <div
              key={result.id || `leaderboard-${i}`}
              className='flex items-center p-2 sm:p-3 rounded-lg hover:bg-slate-700/50 transition-all duration-200 group'
            >
              <div className='w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-purple-600/30 to-pink-600/30 flex items-center justify-center mr-2 sm:mr-3 border border-purple-500/30 flex-shrink-0'>
                {(() => {
                  if (i === 0)
                    return (
                      <Crown className='w-3 h-3 sm:w-4 sm:h-4 text-yellow-400' />
                    );
                  if (i === 1)
                    return (
                      <Medal className='w-3 h-3 sm:w-4 sm:h-4 text-gray-400' />
                    );
                  if (i === 2)
                    return (
                      <Award className='w-3 h-3 sm:w-4 sm:h-4 text-amber-500' />
                    );
                  return (
                    <span className='text-xs font-bold text-purple-300'>
                      #{i + 1}
                    </span>
                  );
                })()}
              </div>
              <div className='flex-1 min-w-0 overflow-hidden'>
                <p
                  className='font-bold text-xs sm:text-sm text-purple-300 group-hover:text-purple-200 truncate'
                  title={
                    result.user?.name || t('community.unknownUser', 'community')
                  }
                >
                  {result.user?.name || t('community.unknownUser', 'community')}
                </p>
                <span className='text-[10px] sm:text-xs text-gray-400'>
                  {result.totalGames || 0} {t('community.games', 'community')}
                </span>
              </div>
              <div className='text-right flex-shrink-0 ml-2'>
                <div className='text-sm sm:text-lg font-bold text-yellow-400'>
                  {result.score ? result.score.toLocaleString() : '0'}
                </div>
                <div className='text-[10px] sm:text-xs text-gray-500'>
                  {t('community.points', 'community')}
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className='text-gray-400 text-center text-sm'>
            {t('community.noRanking', 'community')}
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default FameHall;
