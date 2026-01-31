'use client';

import { AccessGate } from '@/components/premium/AccessGate';
import { useAchievements } from '@/hooks/use-achievements';
import { useIntl } from '@/providers/IntlProvider';
import { Flame, Star, Trophy, Zap } from 'lucide-react';
import { ProfileInfo } from './components/ProfileInfo';
import { SubscriptionProfileCard } from './components/SubscriptionProfileCard';
import { UserStats } from './components/UserStats';

export default function ProfilePage() {
  const { t } = useIntl();
  const { achievements, userAchievements, loading } = useAchievements();

  const unlockedCount = userAchievements.length;
  const totalCount = achievements.length;
  const trophyAchievements = achievements.filter(
    a => a.rarity === 'epic' || a.rarity === 'legendary'
  );
  const unlockedTrophiesCount = trophyAchievements.filter(a =>
    userAchievements.some(ua => ua.achievementId === a.id)
  ).length;

  return (
    <AccessGate feature='USER_PROFILE' className='h-screen overflow-hidden p-0'>
      <div className='relative h-full w-full overflow-hidden bg-slate-950'>
        <div className='absolute inset-0 opacity-70 bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.25),_transparent_45%),_radial-gradient(circle_at_bottom,_rgba(236,72,153,0.18),_transparent_40%)]' />
        <div className='absolute inset-0 pointer-events-none mix-blend-screen opacity-40 bg-[conic-gradient(from_90deg,_rgba(14,165,233,0.15),_rgba(99,102,241,0.05),_rgba(236,72,153,0.12),_rgba(14,165,233,0.15))]' />
        <div className='relative z-10 grid h-full grid-cols-1 md:grid-cols-2 grid-rows-2 gap-3 sm:gap-4 p-3 sm:p-4 md:p-5'>
          {/* Profile Card */}
          <div className='group relative min-h-0 overflow-hidden rounded-2xl border border-indigo-500/30 bg-indigo-950/40 backdrop-blur-md flex flex-col shadow-[0_20px_60px_rgba(30,64,175,0.25)]'>
            <div className='absolute inset-0 opacity-0 group-hover:opacity-60 transition-opacity duration-500 bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.45),_transparent_60%)] blur-2xl' />
            <div className='relative z-10 flex flex-col h-full'>
              <div className='px-5 py-4 sm:px-6 sm:py-5 border-b border-indigo-500/25 bg-gradient-to-r from-indigo-600/30 via-transparent to-transparent flex items-center justify-between'>
                <div className='flex items-center gap-3'>
                  <Zap className='h-5 w-5 text-indigo-300' />
                  <h3 className='text-base font-black uppercase tracking-[0.2em] text-indigo-100'>
                    {t('profile.title', 'profile')}
                  </h3>
                </div>
                <span className='text-xs uppercase tracking-[0.3em] text-indigo-200/70'>
                  ID #{userAchievements.length || '000'}
                </span>
              </div>
              <div className='flex-1 overflow-auto px-5 py-4 sm:px-6 sm:py-5 space-y-4'>
                <ProfileInfo />
                <div className='grid grid-cols-3 gap-3 text-center text-[10px] font-bold uppercase tracking-widest text-slate-400'>
                  <div className='rounded-xl border border-white/10 bg-white/5 py-3'>
                    <p className='text-base text-indigo-200 font-black'>
                      {unlockedCount}
                    </p>
                    <p className='text-[10px]'>
                      {t('profile.badges', 'profile')}
                    </p>
                  </div>
                  <div className='rounded-xl border border-white/10 bg-white/5 py-3'>
                    <p className='text-base text-emerald-200 font-black'>
                      {totalCount}
                    </p>
                    <p className='text-[10px]'>
                      {t('profile.total', 'profile')}
                    </p>
                  </div>
                  <div className='rounded-xl border border-white/10 bg-white/5 py-3'>
                    <p className='text-base text-fuchsia-200 font-black'>
                      {unlockedTrophiesCount}
                    </p>
                    <p className='text-[10px]'>
                      {t('profile.trophies', 'profile')}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Card */}
          <div className='group relative min-h-0 overflow-hidden rounded-2xl border border-purple-500/25 bg-purple-950/40 backdrop-blur-md flex flex-col shadow-[0_20px_60px_rgba(109,40,217,0.25)]'>
            <div className='absolute inset-0 opacity-0 group-hover:opacity-50 transition-opacity duration-500 bg-[radial-gradient(circle_at_bottom,_rgba(168,85,247,0.4),_transparent_55%)] blur-2xl' />
            <div className='relative z-10 flex flex-col h-full'>
              <div className='px-5 py-4 sm:px-6 sm:py-5 border-b border-purple-500/25 bg-gradient-to-r from-purple-600/25 via-transparent to-transparent flex items-center justify-between'>
                <div className='flex items-center gap-3'>
                  <Flame className='h-5 w-5 text-purple-300' />
                  <h3 className='text-base font-black uppercase tracking-[0.2em] text-purple-100'>
                    {t('profile.statistics', 'profile')}
                  </h3>
                </div>
                <span className='text-xs uppercase tracking-[0.3em] text-purple-200/70'>
                  {t('profile.xpBoost', 'profile')}
                </span>
              </div>
              <div className='flex-1 overflow-auto px-5 py-4 sm:px-6 sm:py-5'>
                <UserStats />
              </div>
            </div>
          </div>

          {/* Subscription Card */}
          <div className='group relative min-h-0 overflow-hidden rounded-2xl border border-yellow-500/25 bg-yellow-950/30 backdrop-blur-md flex flex-col shadow-[0_20px_60px_rgba(217,119,6,0.25)]'>
            <div className='absolute inset-0 opacity-0 group-hover:opacity-60 transition-opacity duration-500 bg-[radial-gradient(circle_at_top,_rgba(234,179,8,0.4),_transparent_55%)] blur-2xl' />
            <div className='relative z-10 flex flex-col h-full'>
              <div className='px-5 py-4 sm:px-6 sm:py-5 border-b border-yellow-500/25 bg-gradient-to-r from-yellow-500/25 via-transparent to-transparent flex items-center justify-between'>
                <div className='flex items-center gap-3'>
                  <Star className='h-5 w-5 text-amber-300' />
                  <h3 className='text-base font-black uppercase tracking-[0.2em] text-amber-50'>
                    {t('profile.subscription', 'profile')}
                  </h3>
                </div>
                <span className='text-xs uppercase tracking-[0.3em] text-amber-200/70'>
                  {t('profile.vip', 'profile')}
                </span>
              </div>
              <div className='flex-1 overflow-auto px-5 py-4 sm:px-6 sm:py-5'>
                <SubscriptionProfileCard />
                <div className='mt-4 grid grid-cols-2 gap-3 text-[10px] font-bold uppercase tracking-widest text-amber-200/80'>
                  <div className='rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-center'>
                    <p className='text-base font-black text-amber-200'>+25%</p>
                    <p>{t('profile.rewardBoost', 'profile')}</p>
                  </div>
                  <div className='rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-center'>
                    <p className='text-base font-black text-amber-200'>
                      {t('profile.elite', 'profile')}
                    </p>
                    <p>{t('profile.access', 'profile')}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Achievements Card */}
          <div className='group relative min-h-0 overflow-hidden rounded-2xl border border-orange-500/25 bg-orange-950/30 backdrop-blur-md flex flex-col shadow-[0_20px_60px_rgba(251,146,60,0.25)]'>
            <div className='absolute inset-0 opacity-0 group-hover:opacity-60 transition-opacity duration-500 bg-[radial-gradient(circle_at_center,_rgba(251,191,36,0.35),_transparent_60%)] blur-2xl' />
            <div className='relative z-10 flex flex-col h-full'>
              <div className='px-5 py-4 sm:px-6 sm:py-5 border-b border-orange-500/25 bg-gradient-to-r from-orange-500/25 via-transparent to-transparent flex items-center justify-between'>
                <div className='flex items-center gap-3'>
                  <Trophy className='h-5 w-5 text-orange-300' />
                  <h3 className='text-base font-black uppercase tracking-[0.2em] text-orange-50'>
                    {t('profile.achievements', 'profile')}
                  </h3>
                </div>
                <span className='text-xs uppercase tracking-[0.3em] text-orange-200/80'>
                  {t('profile.legacy', 'profile')}
                </span>
              </div>
              <div className='flex-1 overflow-auto px-5 py-4 sm:px-6 sm:py-5 flex flex-col justify-between text-center'>
                <div className='grid grid-cols-2 gap-4'>
                  <div className='rounded-2xl border border-white/15 bg-white/5 p-4'>
                    <p className='text-[11px] font-black uppercase tracking-widest text-orange-200/70'>
                      {t('profile.collectionShort', 'profile')}
                    </p>
                    <p className='text-3xl font-black bg-gradient-to-r from-orange-300 via-amber-200 to-yellow-200 bg-clip-text text-transparent'>
                      {loading ? '...' : `${unlockedCount}/${totalCount}`}
                    </p>
                  </div>
                  <div className='rounded-2xl border border-white/15 bg-white/5 p-4'>
                    <p className='text-[11px] font-black uppercase tracking-widest text-orange-200/70'>
                      {t('profile.trophies', 'profile')}
                    </p>
                    <p className='text-3xl font-black bg-gradient-to-r from-orange-300 via-amber-200 to-yellow-200 bg-clip-text text-transparent flex items-center justify-center gap-2'>
                      <Trophy className='h-7 w-7 text-orange-300 drop-shadow-[0_0_15px_rgba(251,146,60,0.6)]' />
                      {loading ? '...' : unlockedTrophiesCount}
                    </p>
                  </div>
                </div>
                <div className='mt-5 flex items-center justify-center gap-3 text-xs font-black uppercase tracking-[0.3em] text-orange-200/70'>
                  <span className='h-px w-12 bg-orange-500/40' />
                  {t('profile.chasingLegend', 'profile')}
                  <span className='h-px w-12 bg-orange-500/40' />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AccessGate>
  );
}
