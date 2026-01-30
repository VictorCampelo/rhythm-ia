'use client';
export function CommunityResultsStats({
  t,
  stats,
  formatNumber,
}: {
  t: (key: string, ns?: string) => string;
  stats: any;
  formatNumber: (num: number) => string;
}) {
  return (
    <div className='grid grid-cols-2 gap-2 sm:gap-4 min-w-0'>
      <div className='text-center p-2 sm:p-3 rounded-lg bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20 min-w-0 overflow-hidden'>
        <div
          className='text-lg sm:text-2xl font-black text-purple-400 mb-1 truncate'
          title={formatNumber(stats.totalUsers)}
        >
          {formatNumber(stats.totalUsers)}
        </div>
        <div className='text-[10px] sm:text-xs text-gray-400 break-words line-clamp-2'>
          {t('community.registeredPlayers', 'community')}
        </div>
      </div>
      <div className='text-center p-2 sm:p-3 rounded-lg bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20 min-w-0 overflow-hidden'>
        <div
          className='text-lg sm:text-2xl font-black text-blue-400 mb-1 truncate'
          title={formatNumber(stats.todayGames)}
        >
          {formatNumber(stats.todayGames)}
        </div>
        <div className='text-[10px] sm:text-xs text-gray-400 break-words line-clamp-2'>
          {t('community.todayGames', 'community')}
        </div>
      </div>
      <div className='text-center p-2 sm:p-3 rounded-lg bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20 min-w-0 overflow-hidden'>
        <div className='text-lg sm:text-2xl font-black text-green-400 mb-1'>
          {stats.avgAccuracy > 0 ? `${stats.avgAccuracy}%` : '0%'}
        </div>
        <div className='text-[10px] sm:text-xs text-gray-400 break-words line-clamp-2'>
          {t('community.averageAccuracy', 'community')}
        </div>
      </div>
      <div className='text-center p-2 sm:p-3 rounded-lg bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/20 min-w-0 overflow-hidden'>
        <div
          className='text-lg sm:text-2xl font-black text-yellow-400 mb-1 truncate'
          title={formatNumber(stats.todaySRanks)}
        >
          {formatNumber(stats.todaySRanks)}
        </div>
        <div className='text-[10px] sm:text-xs text-gray-400 break-words line-clamp-2'>
          {t('community.todaySRanks', 'community')}
        </div>
      </div>
    </div>
  );
}
