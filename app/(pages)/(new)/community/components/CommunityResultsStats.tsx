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
  const statsItems = [
    {
      value: formatNumber(stats.totalUsers),
      label: t('community.registeredPlayers', 'community'),
      gradient: 'from-purple-500/15 to-pink-500/15',
      border: 'border-purple-500/25',
      textColor: 'text-purple-300',
    },
    {
      value: formatNumber(stats.todayGames),
      label: t('community.todayGames', 'community'),
      gradient: 'from-blue-500/15 to-cyan-500/15',
      border: 'border-blue-500/25',
      textColor: 'text-blue-300',
    },
    {
      value: stats.avgAccuracy > 0 ? `${stats.avgAccuracy}%` : '0%',
      label: t('community.averageAccuracy', 'community'),
      gradient: 'from-green-500/15 to-emerald-500/15',
      border: 'border-green-500/25',
      textColor: 'text-green-300',
    },
    {
      value: formatNumber(stats.todaySRanks),
      label: t('community.todaySRanks', 'community'),
      gradient: 'from-yellow-500/15 to-orange-500/15',
      border: 'border-yellow-500/25',
      textColor: 'text-yellow-300',
    },
  ];

  return (
    <div className='grid grid-cols-2 gap-2'>
      {statsItems.map((item, index) => (
        <div
          key={index}
          className={`text-center p-2.5 rounded-lg bg-gradient-to-br ${item.gradient} border ${item.border}`}
        >
          <div className={`text-lg font-black ${item.textColor} mb-1`}>
            {item.value}
          </div>
          <div className='text-xs text-gray-300 font-medium'>
            {item.label}
          </div>
        </div>
      ))}
    </div>
  );
}
