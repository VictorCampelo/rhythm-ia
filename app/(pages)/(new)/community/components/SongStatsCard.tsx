'use client';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useIntl } from '@/providers/IntlProvider';
import { TrendingUp } from 'lucide-react';
import { SongStat } from './SongStat';

export const SongStatsCard = ({ stats }: { stats: SongStat[] }) => {
  const { t } = useIntl();
  return (
    <Card className='bg-slate-800/40 border border-slate-700/50'>
      <CardHeader className='pb-2'>
        <CardTitle className='flex items-center gap-2 text-sm text-green-300 font-semibold'>
          <TrendingUp className='text-green-400 w-4 h-4' />
          {t('community.trendingSongs', 'community')}
        </CardTitle>
      </CardHeader>
      <CardContent className='space-y-1.5'>
        {stats.slice(0, 5).map((stat, index) => (
          <div
            key={stat._id}
            className='p-2 rounded-lg bg-slate-700/20 hover:bg-slate-700/30 transition-colors border border-slate-600/30'
          >
            <div className='flex items-center justify-between mb-1.5'>
              <div className='flex items-center gap-2'>
                <div className='w-6 h-6 rounded-lg bg-gradient-to-br from-green-500/30 to-blue-500/30 flex items-center justify-center text-xs font-bold text-green-200 border border-green-400/30'>
                  {index + 1}
                </div>
                <p className='font-semibold text-xs text-green-200 truncate max-w-[100px]'>
                  {stat._id}
                </p>
              </div>
              <Badge className='bg-yellow-500/20 text-yellow-300 border border-yellow-500/30 text-xs font-semibold px-1.5 py-0.5'>
                {stat.sRanks} S
              </Badge>
            </div>
            <div className='grid grid-cols-2 gap-1.5 text-xs'>
              <div className='text-gray-400'>
                <span className='text-purple-300 font-semibold'>
                  {stat.totalPlays}
                </span>{' '}
                {t('community.plays', 'community')}
              </div>
              <div className='text-gray-400'>
                <span className='text-blue-300 font-semibold'>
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
