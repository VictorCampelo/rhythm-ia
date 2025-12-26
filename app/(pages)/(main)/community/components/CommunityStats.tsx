import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy, Users, Flame, Target } from 'lucide-react';
import { useIntl } from '@/providers/IntlProvider';

interface CommunityStatsProps {
  stats?: {
    totalUsers: number;
    todayGames: number;
    avgAccuracy: number;
    todaySRanks: number;
  };
}

export function CommunityStats({ stats }: CommunityStatsProps) {
  const { t } = useIntl();

  // Default values if stats are not provided
  const communityStats = stats || {
    totalUsers: 0,
    todayGames: 0,
    avgAccuracy: 0,
    todaySRanks: 0,
  };

  return (
    <Card className='bg-gradient-to-br from-slate-800/60 via-slate-800/40 to-indigo-900/20 border border-slate-700/50'>
      <CardHeader>
        <CardTitle className='flex items-center gap-2 text-indigo-300'>
          <Flame className='text-orange-400' />
          {t('community.stats', 'community')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className='grid grid-cols-2 gap-4'>
          <div className='bg-slate-700/30 rounded-lg p-3 border border-slate-600/30'>
            <div className='flex items-center gap-2 mb-1'>
              <Users className='w-4 h-4 text-blue-400' />
              <span className='text-xs text-gray-400'>
                {t('community.totalPlayers', 'community')}
              </span>
            </div>
            <div className='text-lg font-bold text-blue-300'>
              {communityStats.totalUsers.toLocaleString()}
            </div>
          </div>
          <div className='bg-slate-700/30 rounded-lg p-3 border border-slate-600/30'>
            <div className='flex items-center gap-2 mb-1'>
              <Flame className='w-4 h-4 text-orange-400' />
              <span className='text-xs text-gray-400'>
                {t('community.gamesToday', 'community')}
              </span>
            </div>
            <div className='text-lg font-bold text-orange-300'>
              {communityStats.todayGames.toLocaleString()}
            </div>
          </div>
          <div className='bg-slate-700/30 rounded-lg p-3 border border-slate-600/30'>
            <div className='flex items-center gap-2 mb-1'>
              <Target className='w-4 h-4 text-green-400' />
              <span className='text-xs text-gray-400'>
                {t('community.avgAccuracy', 'community')}
              </span>
            </div>
            <div className='text-lg font-bold text-green-300'>
              {communityStats.avgAccuracy.toFixed(1)}%
            </div>
          </div>
          <div className='bg-slate-700/30 rounded-lg p-3 border border-slate-600/30'>
            <div className='flex items-center gap-2 mb-1'>
              <Trophy className='w-4 h-4 text-purple-400' />
              <span className='text-xs text-gray-400'>
                {t('community.sRanksToday', 'community')}
              </span>
            </div>
            <div className='text-lg font-bold text-purple-300'>
              {communityStats.todaySRanks}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}