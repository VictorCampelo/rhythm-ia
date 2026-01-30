'use client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { UserAchievement, UserPoints } from '@/lib/types/collections';
import { Coins, Star } from 'lucide-react';

export function UserPointsProgress(props: {
  t: any;
  userAchievements: UserAchievement[];
  userPoints: UserPoints | null;
}) {
  return (
    <div className='grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 mt-6 sm:mt-8'>
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-3 text-xl'>
            <Coins className='w-6 h-6 text-yellow-500' />
            {props.t('profile.points', 'profile')}
          </CardTitle>
        </CardHeader>
        <CardContent className='p-6'>
          <p className='text-4xl font-black text-yellow-500'>
            {props.userPoints?.totalPoints.toLocaleString() ?? 0}
          </p>
          <p className='text-xs font-bold uppercase tracking-wider text-muted-foreground mt-1'>
            {props.t('profile.totalAccumulated', 'profile')}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Star className='w-4 h-4 text-yellow-500' />
            {props.t('profile.progress', 'profile')}
          </CardTitle>
        </CardHeader>
        <CardContent className='p-6'>
          <p className='text-4xl font-black text-indigo-400'>
            {props.userAchievements.length > 0
              ? Math.round((props.userAchievements.length / 13) * 100)
              : 0}
            %
          </p>
          <p className='text-xs font-bold uppercase tracking-wider text-muted-foreground mt-1'>
            {props.t('profile.achievementsCompleted', 'profile')}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
