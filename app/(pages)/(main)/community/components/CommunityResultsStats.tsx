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
    <div className='grid grid-cols-2 gap-3 min-w-0'>
      <div className='group relative p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 transition-all duration-300 min-w-0 flex flex-col items-center justify-center text-center overflow-hidden'>
        <div className='absolute inset-0 bg-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity' />
        <div
          className='relative z-10 text-xl font-black text-white tabular-nums mb-1 truncate w-full'
          title={formatNumber(stats.totalUsers)}
        >
          {formatNumber(stats.totalUsers)}
        </div>
        <div className='relative z-10 text-[9px] font-black text-slate-500 uppercase tracking-widest leading-tight'>
          {t('community.registeredPlayers', 'community')}
        </div>
      </div>

      <div className='group relative p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 transition-all duration-300 min-w-0 flex flex-col items-center justify-center text-center overflow-hidden'>
        <div className='absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity' />
        <div
          className='relative z-10 text-xl font-black text-white tabular-nums mb-1 truncate w-full'
          title={formatNumber(stats.todayGames)}
        >
          {formatNumber(stats.todayGames)}
        </div>
        <div className='relative z-10 text-[9px] font-black text-slate-500 uppercase tracking-widest leading-tight'>
          {t('community.todayGames', 'community')}
        </div>
      </div>

      <div className='group relative p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 transition-all duration-300 min-w-0 flex flex-col items-center justify-center text-center overflow-hidden'>
        <div className='absolute inset-0 bg-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity' />
        <div className='relative z-10 text-xl font-black text-white tabular-nums mb-1'>
          {stats.avgAccuracy > 0 ? `${stats.avgAccuracy}%` : '0%'}
        </div>
        <div className='relative z-10 text-[9px] font-black text-slate-500 uppercase tracking-widest leading-tight'>
          {t('community.averageAccuracy', 'community')}
        </div>
      </div>

      <div className='group relative p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 transition-all duration-300 min-w-0 flex flex-col items-center justify-center text-center overflow-hidden'>
        <div className='absolute inset-0 bg-yellow-500/5 opacity-0 group-hover:opacity-100 transition-opacity' />
        <div
          className='relative z-10 text-xl font-black text-white tabular-nums mb-1 truncate w-full'
          title={formatNumber(stats.todaySRanks)}
        >
          {formatNumber(stats.todaySRanks)}
        </div>
        <div className='relative z-10 text-[9px] font-black text-slate-500 uppercase tracking-widest leading-tight'>
          {t('community.todaySRanks', 'community')}
        </div>
      </div>
    </div>
  );
}
