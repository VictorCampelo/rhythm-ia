'use client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { UserStats } from '@/lib/types/collections';
import { Trophy } from 'lucide-react';

export function UserPlayStats({
  t,
  stats,
  length,
}: {
  t: any;
  stats: UserStats | null;
  length: number;
}) {
  return (
    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5 mt-6 sm:mt-8'>
      <Card>
        <CardHeader>
          <CardTitle>{t('profile.totalScore', 'profile')}</CardTitle>
        </CardHeader>
        <CardContent className='p-6'>
          <p className='text-4xl font-black text-indigo-400'>
            {stats?.totalScore.toLocaleString() ?? 0}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t('profile.gamesPlayed', 'profile')}</CardTitle>
        </CardHeader>
        <CardContent className='p-6'>
          <p className='text-4xl font-black text-purple-400'>
            {stats?.totalGamesPlayed ?? 0}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t('profile.avgAccuracy', 'profile')}</CardTitle>
        </CardHeader>
        <CardContent className='p-6'>
          <p className='text-4xl font-black text-teal-400'>
            {stats?.avgAccuracy.toFixed(2) ?? 0}%
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t('profile.timePlayed', 'profile')}</CardTitle>
        </CardHeader>
        <CardContent className='p-6'>
          <p className='text-4xl font-black text-blue-400'>
            {Math.floor((stats?.totalPlayTimeInSeconds ?? 0) / 3600)}h
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Trophy className='w-4 h-4 text-yellow-500' />
            {t('profile.achievements', 'profile')}
          </CardTitle>
        </CardHeader>
        <CardContent className='p-6'>
          <p className='text-4xl font-black text-orange-400'>{length}</p>
          <p className='text-sm text-muted-foreground'>
            {t('profile.unlocked', 'profile')}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
