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
      <p className='text-xs text-slate-400'>
        {t('profile.signInToView', 'profile')}
      </p>
    );
  }

  const levelInfo = stats
    ? getLevelProgress(stats.totalScore || 0)
    : { level: 1, percentage: 0, nextLevelExp: 1000, currentExp: 0 };

  return (
    <div className='space-y-4'>
      <div className='flex items-center gap-4'>
        <div className='relative flex-shrink-0'>
          <div className='w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center text-white font-black text-2xl'>
            {session.user.name?.charAt(0) || 'U'}
          </div>
          <div className='absolute -bottom-1 -right-1 bg-yellow-500 text-black font-black text-[10px] px-1.5 py-0.5 rounded border-2 border-slate-900'>
            {levelInfo.level}
          </div>
        </div>
        <div className='flex-1 min-w-0'>
          <h3 className='text-base font-black truncate'>{session.user.name}</h3>
          <p className='text-xs text-slate-400 truncate'>
            {session.user.email}
          </p>
        </div>
      </div>

      <div className='space-y-2'>
        <div className='flex justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500'>
          <span>LVL {levelInfo.level}</span>
          <span>
            {levelInfo.currentExp.toLocaleString()}/
            {levelInfo.nextLevelExp.toLocaleString()}
          </span>
        </div>
        <div className='h-2.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700/50'>
          <div
            className='h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-1000'
            style={{ width: `${levelInfo.percentage}%` }}
          />
        </div>
      </div>
    </div>
  );
}
