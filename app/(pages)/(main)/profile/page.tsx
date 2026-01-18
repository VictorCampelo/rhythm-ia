'use client';

import { GameHistory } from '@/components/auth/GameHistory';
import { AccessGate } from '@/components/premium/AccessGate';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAchievements } from '@/hooks/use-achievements';
import { useIntl } from '@/providers/IntlProvider';
import { ChevronRight, Trophy } from 'lucide-react';
import Link from 'next/link';
import { ProfileInfo } from './components/ProfileInfo';
import { SubscriptionProfileCard } from './components/SubscriptionProfileCard';
import { UserStats } from './components/UserStats';

export default function ProfilePage() {
  const { t } = useIntl();
  const { achievements, userAchievements, loading } = useAchievements();

  const unlockedCount = userAchievements.length;
  const totalCount = achievements.length;
  const trophyAchievements = achievements.filter(
    (a) => a.rarity === 'epic' || a.rarity === 'legendary'
  );
  const unlockedTrophiesCount = trophyAchievements.filter((a) =>
    userAchievements.some((ua) => ua.achievementId === a.id)
  ).length;

  return (
    <AccessGate feature='USER_PROFILE' className='m-4 md:m-8'>
      <div className='container mx-auto px-4 py-8 max-w-6xl'>
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-8'>
          <div className='space-y-6'>
            <Card>
              <CardHeader>
                <CardTitle>{t('profile.title', 'profile')}</CardTitle>
              </CardHeader>
              <CardContent>
                <ProfileInfo />
              </CardContent>
            </Card>

            <SubscriptionProfileCard />

            <Card>
              <CardHeader>
                <CardTitle>{t('profile.statistics', 'profile')}</CardTitle>
              </CardHeader>
              <CardContent>
                <UserStats />
              </CardContent>
            </Card>
          </div>

          <div>
            <GameHistory />
          </div>
        </div>

        <div className='mt-8'>
          <Card className='bg-gradient-to-br from-slate-900 to-indigo-950/20 border-indigo-500/20 overflow-hidden group hover:border-indigo-500/40 transition-all'>
            <CardHeader className='flex flex-row items-center justify-between'>
              <CardTitle className='flex items-center gap-2'>
                <Trophy className='w-5 h-5 text-yellow-500' />
                {t('profile.achievements', 'profile')}
              </CardTitle>
              <Link
                href='/achievements'
                className='text-xs font-black uppercase tracking-widest text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1 group'
              >
                {t('profile.viewAll', 'profile')}
                <ChevronRight className='w-4 h-4 group-hover:translate-x-1 transition-transform' />
              </Link>
            </CardHeader>
            <CardContent>
              <div className='bg-black/20 rounded-2xl p-6 border border-white/5'>
                <div className='flex items-center justify-center gap-8 py-4'>
                  <div className='text-center'>
                    <p className='text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1'>Coleção</p>
                    <p className='text-3xl font-black text-white'>
                      {loading ? '...' : `${unlockedCount} / ${totalCount}`}
                    </p>
                  </div>
                  <div className='w-px h-12 bg-white/10' />
                  <div className='text-center'>
                    <p className='text-[10px] font-black uppercase tracking-widest text-yellow-500 mb-1'>Troféus</p>
                    <div className='flex items-center gap-2'>
                      <Trophy className='w-6 h-6 text-yellow-500 drop-shadow-[0_0_8px_rgba(234,179,8,0.5)]' />
                      <span className='text-3xl font-black text-white'>
                        {loading ? '...' : unlockedTrophiesCount}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AccessGate>
  );
}
