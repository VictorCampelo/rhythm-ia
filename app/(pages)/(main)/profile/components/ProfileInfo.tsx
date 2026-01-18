'use client';
import { useUserStats } from '@/hooks/use-user-stats';
import { getLevelProgress } from '@/lib/utils/level-utils';
import { useIntl } from '@/providers/IntlProvider';
import { useSession } from 'next-auth/react';

export function ProfileInfo() {
  const { t } = useIntl();
  const { data: session } = useSession();
  const { stats } = useUserStats();

  if (!session?.user) {
    return (
      <p className='text-muted-foreground'>
        {t('profile.signInToView', 'profile')}
      </p>
    );
  }

  const levelInfo = stats ? getLevelProgress(stats.totalScore || 0) : { level: 1, percentage: 0, nextLevelExp: 1000, currentExp: 0 };

  return (
    <div className='space-y-6'>
      <div className='flex items-center space-x-6'>
        <div className='relative'>
          <div className='w-20 h-20 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center text-white font-black text-3xl shadow-lg shadow-indigo-500/20 transform rotate-3'>
            <span className='-rotate-3'>{session.user.name?.charAt(0) || 'U'}</span>
          </div>
          <div className='absolute -bottom-2 -right-2 bg-yellow-500 text-black font-black text-xs px-2 py-1 rounded-lg border-2 border-slate-900 shadow-xl'>
            LVL {levelInfo.level}
          </div>
        </div>
        <div className='flex-1'>
          <h3 className='text-2xl font-black tracking-tight'>{session.user.name}</h3>
          <p className='text-slate-400 font-medium'>{session.user.email}</p>
        </div>
      </div>

      <div className='space-y-2'>
        <div className='flex justify-between text-xs font-bold uppercase tracking-wider text-slate-500'>
          <span>{t('profile.level', 'profile')} {levelInfo.level}</span>
          <span>{levelInfo.currentExp.toLocaleString()} / {levelInfo.nextLevelExp.toLocaleString()} {t('profile.exp', 'profile')}</span>
        </div>
        <div className='h-3 bg-slate-800 rounded-full overflow-hidden border border-slate-700/50 p-0.5'>
          <div
            className='h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full transition-all duration-1000'
            style={{ width: `${levelInfo.percentage}%` }}
          />
        </div>
        <p className='text-[10px] text-slate-500 font-bold text-right uppercase tracking-widest'>
          {Math.floor(levelInfo.nextLevelExp - levelInfo.currentExp).toLocaleString()} {t('profile.exp', 'profile')} para o {t('profile.nextLevel', 'profile')}
        </p>
      </div>
    </div>
  );
}
