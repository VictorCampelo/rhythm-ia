import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Music, Target, TrendingUp, Trophy, Users } from 'lucide-react';
import { useIntl } from '@/providers/IntlProvider';

interface SongStats {
  totalPlays: number;
  avgScore: number;
  avgAccuracy: number;
  sRanks: number;
}

interface SongStatsCardProps {
  stats: SongStats | null;
}

export function SongStatsCard({ stats }: SongStatsCardProps) {
  const { t } = useIntl();

  if (!stats) {
    return null;
  }

  return (
    <Card className='bg-gradient-to-br from-slate-800/60 via-slate-800/40 to-blue-900/20 border border-slate-700/50'>
      <CardHeader>
        <CardTitle className='flex items-center gap-2 text-blue-300'>
          <Music className='text-blue-400' />
          {t('community.songStats', 'community')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className='grid grid-cols-2 gap-4'>
          <div className='bg-slate-700/30 rounded-lg p-3 border border-slate-600/30'>
            <div className='flex items-center gap-2 mb-1'>
              <Users className='w-4 h-4 text-blue-400' />
              <span className='text-xs text-gray-400'>
                {t('community.plays', 'community')}
              </span>
            </div>
            <div className='text-lg font-bold text-blue-300'>
              {stats.totalPlays.toLocaleString()}
            </div>
          </div>
          <div className='bg-slate-700/30 rounded-lg p-3 border border-slate-600/30'>
            <div className='flex items-center gap-2 mb-1'>
              <Target className='w-4 h-4 text-green-400' />
              <span className='text-xs text-gray-400'>
                {t('community.avgScore', 'community')}
              </span>
            </div>
            <div className='text-lg font-bold text-green-300'>
              {stats.avgScore.toLocaleString()}
            </div>
          </div>
          <div className='bg-slate-700/30 rounded-lg p-3 border border-slate-600/30'>
            <div className='flex items-center gap-2 mb-1'>
              <TrendingUp className='w-4 h-4 text-yellow-400' />
              <span className='text-xs text-gray-400'>
                {t('community.avgAccuracy', 'community')}
              </span>
            </div>
            <div className='text-lg font-bold text-yellow-300'>
              {stats.avgAccuracy.toFixed(1)}%
            </div>
          </div>
          <div className='bg-slate-700/30 rounded-lg p-3 border border-slate-600/30'>
            <div className='flex items-center gap-2 mb-1'>
              <Trophy className='w-4 h-4 text-purple-400' />
              <span className='text-xs text-gray-400'>
                {t('community.sRanks', 'community')}
              </span>
            </div>
            <div className='text-lg font-bold text-purple-300'>
              {stats.sRanks}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}