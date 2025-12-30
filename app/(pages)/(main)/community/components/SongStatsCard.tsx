'use client';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useIntl } from '@/providers/IntlProvider';
import { TrendingUp } from 'lucide-react';
import { SongStat } from './SongStat';

export const SongStatsCard = ({ stats }: { stats: SongStat[] }) => {
  const { t } = useIntl();
  return (
    <Card className='bg-gradient-to-br from-slate-800/60 via-slate-800/40 to-purple-900/20 border border-slate-700/50'>
      <CardHeader>
        <CardTitle className='flex items-center gap-2 text-purple-300'>
          <TrendingUp className='text-green-400' />
          {t('community.trendingSongs', 'community')}
        </CardTitle>
      </CardHeader>
      <CardContent className='space-y-3'>
        {stats.slice(0, 5).map((stat, index) => (
          <div
            key={stat._id}
            className='p-3 rounded-lg bg-slate-700/30 hover:bg-slate-700/50 transition-all duration-200 border border-slate-600/30'
          >
            <div className='flex items-center justify-between mb-2'>
              <div className='flex items-center gap-2'>
                <div className='w-6 h-6 rounded-full bg-gradient-to-br from-green-500/30 to-blue-500/30 flex items-center justify-center text-xs font-bold text-green-300'>
                  {index + 1}
                </div>
                <p className='font-bold text-sm text-green-300'>{stat._id}</p>
              </div>
              <Badge className='bg-yellow-500/20 text-yellow-300 border-yellow-500/50 text-xs'>
                {stat.sRanks} S-Ranks
              </Badge>
            </div>
            <div className='grid grid-cols-2 gap-2 text-xs'>
              <div className='text-gray-400'>
                <span className='text-purple-300 font-medium'>
                  {stat.totalPlays}
                </span>{' '}
                {t('community.plays', 'community')}
              </div>
              <div className='text-gray-400'>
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
