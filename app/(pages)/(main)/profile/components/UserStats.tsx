import { useUserStats } from '@/hooks/use-user-stats';
import { useIntl } from '@/providers/IntlProvider';
import { useSession } from 'next-auth/react';

export function UserStats() {
  const { t } = useIntl();
  const { data: session } = useSession();
  const { stats, loading } = useUserStats();

  if (!session?.user) {
    return (
      <p className='text-muted-foreground'>
        {t('profile.signInToViewStats', 'profile')}
      </p>
    );
  }

  if (loading) {
    return (
      <div className='space-y-4'>
        <div className='grid grid-cols-2 gap-4'>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className='h-20 bg-slate-800/50 rounded-xl animate-pulse'></div>
          ))}
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className='text-center p-8 bg-slate-900/50 rounded-xl border border-dashed border-slate-800'>
        <p className='text-slate-400'>
          {t('profile.playGameForStats', 'profile')}
        </p>
      </div>
    );
  }

  return (
    <div className='space-y-4'>
      <div className='grid grid-cols-2 gap-4'>
        <div className='text-center p-4 bg-gradient-to-br from-indigo-500/10 to-indigo-500/5 rounded-xl border border-indigo-500/20'>
          <div className='text-2xl font-black text-indigo-400'>
            {stats.totalGamesPlayed}
          </div>
          <div className='text-[10px] font-bold uppercase tracking-widest text-slate-500'>
            {t('profile.gamesPlayed', 'profile')}
          </div>
        </div>
        <div className='text-center p-4 bg-gradient-to-br from-purple-500/10 to-purple-500/5 rounded-xl border border-purple-500/20'>
          <div className='text-2xl font-black text-purple-400'>
            {stats.bestScore.toLocaleString()}
          </div>
          <div className='text-[10px] font-bold uppercase tracking-widest text-slate-500'>
            {t('profile.bestScore', 'profile')}
          </div>
        </div>
        <div className='text-center p-4 bg-gradient-to-br from-teal-500/10 to-teal-500/5 rounded-xl border border-teal-500/20'>
          <div className='text-2xl font-black text-teal-400'>
            {stats.avgAccuracy.toFixed(1)}%
          </div>
          <div className='text-[10px] font-bold uppercase tracking-widest text-slate-500'>
            {t('profile.avgAccuracy', 'profile')}
          </div>
        </div>
        <div className='text-center p-4 bg-gradient-to-br from-yellow-500/10 to-yellow-500/5 rounded-xl border border-yellow-500/20'>
          <div className='text-2xl font-black text-yellow-400'>
            {stats.maxCombo}
          </div>
          <div className='text-[10px] font-bold uppercase tracking-widest text-slate-500'>
            {t('profile.maxCombo', 'profile')}
          </div>
        </div>
      </div>

      {stats.totalGamesPlayed > 0 && (
        <div className='grid grid-cols-2 gap-4'>
          <div className='text-center p-3 bg-slate-800/50 rounded-xl border border-slate-700/30'>
            <div className='text-lg font-black text-slate-300'>
              {stats.webGames}
            </div>
            <div className='text-[9px] font-bold uppercase tracking-widest text-slate-500'>
              {t('profile.webGames', 'profile')}
            </div>
          </div>
          <div className='text-center p-3 bg-slate-800/50 rounded-xl border border-slate-700/30'>
            <div className='text-lg font-black text-slate-300'>
              {stats.mobileGames}
            </div>
            <div className='text-[9px] font-bold uppercase tracking-widest text-slate-500'>
              {t('profile.mobileGames', 'profile')}
            </div>
          </div>
        </div>
      )}

      {stats.favoriteDevice && (
        <div className='text-center p-3 bg-indigo-500/5 rounded-xl border border-indigo-500/10'>
          <div className='text-[10px] font-bold uppercase tracking-widest text-indigo-400 mb-1'>
            {t('profile.favoriteDevice', 'profile')}
          </div>
          <div className='text-xs font-black text-slate-300'>
            {stats.favoriteDevice}
          </div>
        </div>
      )}
    </div>
  );
}
