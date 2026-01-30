'use client';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useIntl } from '@/providers/IntlProvider';
import { TrendingUp } from 'lucide-react';
import { SongStat } from './SongStat';

export const SongStatsCard = ({ stats }: { stats: SongStat[] }) => {
  const { t } = useIntl();
  return (
    <Card className='bg-gradient-to-br from-slate-800/60 via-slate-800/40 to-purple-900/20 border border-slate-700/50 overflow-hidden min-w-0'>
      <CardHeader className='p-3 sm:p-6'>
        <CardTitle className='flex items-center gap-2 text-purple-300 text-base sm:text-lg truncate min-w-0'>
          <TrendingUp className='text-green-400 flex-shrink-0 w-4 h-4 sm:w-5 sm:h-5' />
          <span className='truncate'>
            {t('community.trendingSongs', 'community')}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className='space-y-2 sm:space-y-3 p-3 sm:p-6 pt-0 min-w-0'>
        {stats.slice(0, 5).map((stat, index) => (
          <div
            key={stat._id}
            className='p-2 sm:p-3 rounded-lg bg-slate-700/30 hover:bg-slate-700/50 transition-all duration-200 border border-slate-600/30 min-w-0 overflow-hidden'
          >
            <div className='flex items-center justify-between gap-2 mb-2 min-w-0'>
              <div className='flex items-center gap-2 min-w-0 flex-1'>
                <div className='w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-gradient-to-br from-green-500/30 to-blue-500/30 flex items-center justify-center text-[10px] sm:text-xs font-bold text-green-300 flex-shrink-0'>
                  {index + 1}
                </div>
                <p
                  className='font-bold text-xs sm:text-sm text-green-300 truncate min-w-0'
                  title={stat._id}
                >
                  {stat._id}
                </p>
              </div>
              <Badge className='bg-yellow-500/20 text-yellow-300 border-yellow-500/50 text-[10px] sm:text-xs flex-shrink-0 whitespace-nowrap'>
                {stat.sRanks} S
              </Badge>
            </div>
            <div className='grid grid-cols-2 gap-1 sm:gap-2 text-[10px] sm:text-xs min-w-0'>
              <div className='text-gray-400 truncate'>
                <span className='text-purple-300 font-medium'>
                  {stat.totalPlays}
                </span>{' '}
                {t('community.plays', 'community')}
              </div>
              <div className='text-gray-400 truncate'>
                <span className='text-blue-300 font-medium'>
                  {stat.avgScore.toFixed(0)}
                </span>{' '}
                {t('community.pts (avg)', 'community')}
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};
