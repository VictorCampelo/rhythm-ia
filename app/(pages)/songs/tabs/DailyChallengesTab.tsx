'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  DailyChallenge,
  Music,
  UserDailyChallenge,
} from '@/lib/types/collections';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { useIntl } from '@/providers/IntlProvider';
import { useReducedMotion } from 'framer-motion';
import {
  Calendar,
  Clock,
  Crown,
  Star,
  Target,
  Trophy,
  Zap
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { DailyChallengeCard } from './components/DailyChallengeCard';
import { TabLayout } from './shared/TabLayout';

interface DailyChallengesTabProps {
  onStartPreloaded: (music: Music, difficulty: Difficulty) => void;
}

const getChallengeTypeIcon = (type: string) => {
  switch (type) {
    case 'score':
      return Target;
    case 'accuracy':
      return Star;
    case 'combo':
      return Zap;
    case 'perfect_songs':
      return Trophy;
    case 'play_time':
      return Clock;
    case 'rank_achievement':
      return Trophy;
    default:
      return Target;
  }
};

const getChallengeTypeColor = (type: string) => {
  switch (type) {
    case 'score':
      return 'from-blue-500 to-indigo-600';
    case 'accuracy':
      return 'from-green-500 to-emerald-600';
    case 'combo':
      return 'from-yellow-500 to-orange-600';
    case 'perfect_songs':
      return 'from-purple-500 to-pink-600';
    case 'play_time':
      return 'from-cyan-500 to-blue-600';
    case 'rank_achievement':
      return 'from-red-500 to-pink-600';
    default:
      return 'from-slate-500 to-slate-600';
  }
};

const getDifficultyValue = (difficulty: number | string): Difficulty => {
  if (typeof difficulty === 'string') {
    return difficulty as Difficulty;
  } else {
    if (difficulty <= 2) return 'easy';
    if (difficulty <= 4) return 'medium';
    return 'hard';
  }
};

const getPremiumBadge = (music: Music) => {
  if (!music.isPremium && !music.isExclusive) return null;

  if (music.isExclusive) {
    return (
      <div className='absolute top-1 left-1'>
        <div className='bg-gradient-to-r from-purple-500/40 to-pink-500/40 backdrop-blur-sm border border-purple-400/60 rounded-full w-6 h-6 flex items-center justify-center shadow-lg'>
          <Crown className='w-3 h-3 text-purple-200' />
        </div>
      </div>
    );
  }

  if (music.isPremium) {
    return (
      <div className='absolute top-1 left-1'>
        <div className='bg-gradient-to-r from-yellow-500/40 to-orange-500/40 backdrop-blur-sm border border-yellow-400/60 rounded-full w-6 h-6 flex items-center justify-center shadow-lg'>
          <Star className='w-3 h-3 text-yellow-200' />
        </div>
      </div>
    );
  }

  return null;
};

export function DailyChallengesTab({
  onStartPreloaded,
}: DailyChallengesTabProps) {
  const { data: session } = useSession();
  const shouldReduceMotion = useReducedMotion();
  const { t } = useIntl();

  const getDifficultyLabel = (difficulty: number | string): string => {
    if (typeof difficulty === 'string') {
      switch (difficulty) {
        case 'easy':
          return t('difficulty.easy', 'dailyChallenges');
        case 'medium':
          return t('difficulty.medium', 'dailyChallenges');
        case 'hard':
          return t('difficulty.hard', 'dailyChallenges');
        default:
          return t('difficulty.medium', 'dailyChallenges');
      }
    } else {
      if (difficulty <= 2) return t('difficulty.easy', 'dailyChallenges');
      if (difficulty <= 4) return t('difficulty.medium', 'dailyChallenges');
      return t('difficulty.hard', 'dailyChallenges');
    }
  };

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
  const [recommendedMusic, setRecommendedMusic] = useState<Music[]>([]);
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<Difficulty>('medium');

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

  useEffect(() => {
    const fetchRecommendedMusic = async () => {
      try {
        const response = await fetch(
          '/api/musics?limit=6&includeSeasons=true&excludePremium=true'
        );
        if (response.ok) {
          const data = await response.json();
          setRecommendedMusic(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error('Error fetching recommended music:', error);
      }
    };

    fetchRecommendedMusic();
  }, []);

  const getProgressDisplay = (progress: number, target: number, type: string) => {
    if (type === 'play_time') {
      const currentMin = Math.floor(progress / 60);
      const targetMin = Math.floor(target / 60);
      return `${currentMin} / ${targetMin} min`;
    }
    return `${progress} / ${target}`;
  };

  const getProgressPercentage = () => {
    if (!todayChallenge || !userChallenge) return 0;
    const percentage = (userChallenge.progress / todayChallenge.target) * 100;
    return Math.min(percentage, 100);
  };

  const getTimeUntilReset = () => {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    const diff = tomorrow.getTime() - now.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    return `${hours}h ${minutes}m`;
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

  return (
    <TabLayout showBackground>
      {todayChallenge ? (
        <DailyChallengeCard
          todayChallenge={todayChallenge}
          userChallenge={userChallenge}
          getProgressPercentage={getProgressPercentage}
          getChallengeDescription={getChallengeDescription}
        />
      ) : (
        <Card className='bg-slate-800/50 border-slate-700'>
          <CardContent className='text-center py-12 text-slate-400'>
            {t('page.noChallenges', 'dailyChallenges')}
          </CardContent>
        </Card>
      )}
    </TabLayout>
  );
}
