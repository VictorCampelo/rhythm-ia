'use client';

import { Button } from '@/components/ui/button';
import { DailyChallenge, UserDailyChallenge } from '@/lib/types/collections';
import { useIntl } from '@/providers/IntlProvider';
import { Calendar, Target } from 'lucide-react';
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
      <div className='py-6 flex flex-col items-center justify-center text-center'>
        <div className='w-16 h-16 mb-4 bg-gradient-to-br from-orange-500/20 to-red-600/20 rounded-2xl flex items-center justify-center border border-orange-500/20 shadow-xl shadow-orange-500/10'>
          <Calendar className='w-8 h-8 text-orange-400' />
        </div>
        <h3 className='text-lg font-bold text-white mb-2 uppercase tracking-tight'>
          {t('page.title', 'dailyChallenges')}
        </h3>
        <p className='text-sm text-slate-400 mb-6 max-w-[240px]'>
          {t('page.loginRequired', 'dailyChallenges')}
        </p>
        <Button
          onClick={() => (window.location.href = '/auth/signin')}
          className='min-w-[180px] bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 font-bold uppercase tracking-widest text-[10px] h-11 rounded-xl shadow-lg shadow-orange-500/20'
        >
          {t('page.loginButton', 'dailyChallenges')}
        </Button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className='p-2 space-y-3'>
        <div className='h-20 w-full bg-white/5 rounded-2xl animate-pulse' />
        <div className='h-20 w-full bg-white/5 rounded-2xl animate-pulse' />
      </div>
    );
  }

  if (!todayChallenge) {
    return (
      <div className='py-12 flex flex-col items-center justify-center text-center'>
        <div className='w-12 h-12 mb-4 bg-slate-800 rounded-full flex items-center justify-center'>
          <Target className='w-6 h-6 text-slate-500' />
        </div>
        <p className='text-slate-400 text-sm font-medium'>
          {t('page.noChallenges', 'dailyChallenges')}
        </p>
      </div>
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
