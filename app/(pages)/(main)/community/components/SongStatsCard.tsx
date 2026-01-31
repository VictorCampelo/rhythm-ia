'use client';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import { Play, Star, TrendingUp } from 'lucide-react';
import { SongStat } from './SongStat';

export const SongStatsCard = ({ stats }: { stats: SongStat[] }) => {
  const { t } = useIntl();
  return (
    <Card className='relative bg-slate-900/40 border border-white/5 rounded-3xl overflow-hidden backdrop-blur-md shadow-2xl'>
      <div className='absolute -top-12 -left-12 w-24 h-24 bg-emerald-500/10 rounded-full blur-[40px]' />

      <CardHeader className='p-6 pb-2'>
        <CardTitle className='flex items-center gap-3 text-white'>
          <div className='p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20'>
            <TrendingUp className='w-5 h-5 text-emerald-400' />
          </div>
          <span className='text-lg font-black tracking-tight'>
            {t('community.trendingSongs', 'community')}
          </span>
        </CardTitle>
      </CardHeader>

      <CardContent className='p-4 sm:p-6 space-y-4'>
        {stats.slice(0, 5).map((stat, index) => (
          <motion.div
            key={stat._id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className='group p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 transition-all cursor-default'
          >
            <div className='flex items-center justify-between gap-4 mb-3'>
              <div className='flex items-center gap-3 min-w-0 flex-1'>
                <div className='w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20'>
                  <span className='text-xs font-black text-emerald-400'>
                    {index + 1}
                  </span>
                </div>
                <p
                  className='font-black text-sm text-white truncate group-hover:text-emerald-400 transition-colors'
                  title={stat._id}
                >
                  {stat._id}
                </p>
              </div>
              <Badge className='bg-yellow-500/10 text-yellow-500 border-yellow-500/20 font-black px-2 py-0.5 rounded-lg'>
                {stat.sRanks} S
              </Badge>
            </div>

            <div className='grid grid-cols-2 gap-4'>
              <div className='flex items-center gap-2'>
                <div className='p-1.5 rounded-lg bg-indigo-500/10'>
                  <Play className='w-3 h-3 text-indigo-400' />
                </div>
                <div className='min-w-0'>
                  <p className='text-sm font-black text-white tabular-nums'>
                    {stat.totalPlays}
                  </p>
                  <p className='text-[8px] font-black text-slate-600 uppercase tracking-widest leading-none'>
                    {t('community.plays', 'community')}
                  </p>
                </div>
              </div>

              <div className='flex items-center gap-2'>
                <div className='p-1.5 rounded-lg bg-amber-500/10'>
                  <Star className='w-3 h-3 text-amber-500' />
                </div>
                <div className='min-w-0'>
                  <p className='text-sm font-black text-white tabular-nums'>
                    {stat.avgScore.toFixed(0)}
                  </p>
                  <p className='text-[8px] font-black text-slate-600 uppercase tracking-widest leading-none'>
                    AVG PTS
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </CardContent>
    </Card>
  );
};
