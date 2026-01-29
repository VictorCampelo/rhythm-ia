import { useUserStats } from '@/hooks/use-user-stats';
import { useIntl } from '@/providers/IntlProvider';
import { useSession } from 'next-auth/react';

export function UserStats() {
  const { t } = useIntl();
  const { data: session } = useSession();
  const { stats, loading } = useUserStats();

  if (!session?.user) {
    return (
      <p className='text-[10px] text-slate-400'>
        {t('profile.signInToViewStats', 'profile')}
      </p>
    );
  }

  if (loading) {
    return (
      <div className='grid grid-cols-2 gap-1'>
        {[1, 2, 3, 4].map(i => (
          <div
            key={i}
            className='h-10 bg-slate-800/50 rounded animate-pulse'
          ></div>
        ))}
      </div>
    );
  }

  if (!stats) {
    return (
      <p className='text-[9px] text-slate-400 text-center'>
        {t('profile.playGameForStats', 'profile')}
      </p>
    );
  }

  return (
    <div className='space-y-2'>
      <div className='grid grid-cols-2 gap-2'>
        <div className='text-center p-2 sm:p-2.5 bg-indigo-500/10 rounded border border-indigo-500/20'>
          <div className='text-sm font-black text-indigo-400'>
            {stats.totalGamesPlayed}
          </div>
          <div className='text-[8px] font-bold uppercase text-slate-500'>
            {t('profile.gamesPlayed', 'profile')}
          </div>
        </div>
        <div className='text-center p-2 sm:p-2.5 bg-purple-500/10 rounded border border-purple-500/20'>
          <div className='text-sm font-black text-purple-400'>
            {stats.bestScore.toLocaleString()}
          </div>
          <div className='text-[8px] font-bold uppercase text-slate-500'>
            {t('profile.bestScore', 'profile')}
          </div>
        </div>
        <div className='text-center p-2 sm:p-2.5 bg-teal-500/10 rounded border border-teal-500/20'>
          <div className='text-sm font-black text-teal-400'>
            {stats.avgAccuracy.toFixed(1)}%
          </div>
          <div className='text-[8px] font-bold uppercase text-slate-500'>
            {t('profile.avgAccuracy', 'profile')}
          </div>
        </div>
        <div className='text-center p-2 sm:p-2.5 bg-yellow-500/10 rounded border border-yellow-500/20'>
          <div className='text-sm font-black text-yellow-400'>
            {stats.maxCombo}
          </div>
          <div className='text-[8px] font-bold uppercase text-slate-500'>
            {t('profile.maxCombo', 'profile')}
          </div>
        </div>
      </div>

      {stats.totalGamesPlayed > 0 && (
        <div className='grid grid-cols-2 gap-2'>
          <div className='text-center p-2 sm:p-2.5 bg-slate-800/50 rounded border border-slate-700/30'>
            <div className='text-xs font-black text-slate-300'>
              {stats.webGames}
            </div>
            <div className='text-[8px] font-bold uppercase text-slate-500'>
              {t('profile.webGames', 'profile')}
            </div>
          </div>
          <div className='text-center p-2 sm:p-2.5 bg-slate-800/50 rounded border border-slate-700/30'>
            <div className='text-xs font-black text-slate-300'>
              {stats.mobileGames}
            </div>
            <div className='text-[8px] font-bold uppercase text-slate-500'>
              {t('profile.mobileGames', 'profile')}
            </div>
          </div>
        </div>
      )}

      {stats.favoriteDevice && (
        <div className='text-center p-2 sm:p-2.5 bg-indigo-500/5 rounded border border-indigo-500/10'>
          <div className='text-[8px] font-bold uppercase text-indigo-400'>
            {t('profile.favoriteDevice', 'profile')}
          </div>
          <div className='text-[9px] font-black text-slate-300'>
            {stats.favoriteDevice}
          </div>
        </div>
      )}
    </div>
  );
}
