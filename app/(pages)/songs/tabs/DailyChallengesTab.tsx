'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DailyChallenge, UserDailyChallenge } from '@/lib/types/collections';
import { useIntl } from '@/providers/IntlProvider';
import { Calendar } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { DailyChallengeCard } from './components/DailyChallengeCard';

export function DailyChallengesTab() {
  const { data: session } = useSession();
  const { t } = useIntl();

  const getChallengeDescription = (challenge: DailyChallenge) => {
    switch (challenge.type) {
      case 'score':
        return t('types.score.description', 'dailyChallenges').replace(
          '{target}',
          challenge.target.toLocaleString()
        );
      case 'accuracy':
        return t('types.accuracy.description', 'dailyChallenges').replace(
          '{target}',
          challenge.target.toString()
        );
      case 'combo':
        return t('types.combo.description', 'dailyChallenges').replace(
          '{target}',
          challenge.target.toString()
        );
      case 'perfect_songs':
        return t('types.perfect_songs.description', 'dailyChallenges').replace(
          '{target}',
          challenge.target.toString()
        );
      case 'play_time':
        return t('types.play_time.description', 'dailyChallenges').replace(
          '{minutes}',
          Math.floor(challenge.target / 60).toString()
        );
      case 'rank_achievement':
        return t(
          'types.rank_achievement.description',
          'dailyChallenges'
        ).replace('{target}', challenge.target.toString());
      default:
        return challenge.description;
    }
  };
  const [todayChallenge, setTodayChallenge] = useState<DailyChallenge | null>(
    null
  );
  const [userChallenge, setUserChallenge] = useState<UserDailyChallenge | null>(
    null
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchDailyChallenges = async () => {
      if (!session?.user) {
        if (isMounted) setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const response = await fetch('/api/daily-challenges');
        if (response.ok && isMounted) {
          const data = await response.json();
          setTodayChallenge(data.todayChallenge);
          setUserChallenge(data.userChallenge);
        }
      } catch (error) {
        console.error('Error fetching daily challenges:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchDailyChallenges();

    return () => {
      isMounted = false;
    };
  }, [session?.user]);

  const getProgressPercentage = () => {
    if (!todayChallenge || !userChallenge) return 0;
    const percentage = (userChallenge.progress / todayChallenge.target) * 100;
    return Math.min(percentage, 100);
  };

  if (!session?.user) {
    return (
      <div className='relative h-full flex flex-col'>
        <div className='absolute inset-0 bg-slate-900/85 -z-20' />
        <div className='relative z-10 flex items-center justify-center h-full'>
          <Card className='bg-slate-800/50 border-slate-700 p-8 text-center max-w-md'>
            <CardContent className='space-y-4'>
              <div className='w-16 h-16 mx-auto bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center'>
                <Calendar className='w-8 h-8 text-white' />
              </div>
              <h3 className='text-xl font-bold text-white'>
                {t('page.title', 'dailyChallenges')}
              </h3>
              <p className='text-slate-400'>
                {t('page.loginRequired', 'dailyChallenges')}
              </p>
              <Button
                onClick={() => (window.location.href = '/auth/signin')}
                className='w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700'
              >
                {t('page.loginButton', 'dailyChallenges')}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className='bg-slate-900/70 border border-slate-700/60 rounded-xl p-4 space-y-4'>
        <div className='h-6 w-40 bg-slate-800/80 rounded animate-pulse' />
        <div className='h-32 w-full bg-slate-800/60 rounded-lg animate-pulse' />
      </div>
    );
  }


  if (!todayChallenge) {
    return (
      <Card className='bg-slate-800/50 border-slate-700'>
        <CardContent className='text-center py-12 text-slate-400'>
          {t('page.noChallenges', 'dailyChallenges')}
        </CardContent>
      </Card>
    );
  }

  return (
    <DailyChallengeCard
      todayChallenge={todayChallenge}
      userChallenge={userChallenge}
      getProgressPercentage={getProgressPercentage}
      getChallengeDescription={getChallengeDescription}
    />
  );
}
