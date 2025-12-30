'use client';

import { AchievementsDisplay } from '@/(pages)/(main)/profile/components/AchievementsDisplay';
import { GameHistory } from '@/components/auth/GameHistory';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useIntl } from '@/providers/IntlProvider';
import { ProfileInfo } from './components/ProfileInfo';
import { SubscriptionProfileCard } from './components/SubscriptionProfileCard';
import { UserStats } from './components/UserStats';

export default function ProfilePage() {
  const { t } = useIntl();

  return (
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
        <Card>
          <CardHeader>
            <CardTitle>{t('profile.achievements', 'profile')}</CardTitle>
          </CardHeader>
          <CardContent>
            <AchievementsDisplay />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
