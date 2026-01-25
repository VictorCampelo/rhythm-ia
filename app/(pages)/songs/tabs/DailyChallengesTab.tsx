'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DailyChallenge,
  Music,
  UserDailyChallenge,
} from '@/lib/types/collections';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { useIntl } from '@/providers/IntlProvider';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Calendar,
  CheckCircle,
  Clock,
  Crown,
  Flame,
  Gift,
  Play,
  Star,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { useEffect, useState } from 'react';

interface DailyChallengesTabProps {
  onStartPreloaded: (music: Music, difficulty: Difficulty) => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 20,
    scale: 0.95,
  },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 25,
    },
  },
};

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

  const getProgressPercentage = () => {
    if (!todayChallenge || !userChallenge) return 0;
    return Math.min(
      (userChallenge.progress / todayChallenge.target) * 100,
      100
    );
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
      <div className='relative h-full flex flex-col'>
        <div className='absolute inset-0 bg-slate-900/85 -z-20' />
        <div className='relative z-10 flex flex-col h-full mt-4 sm:mt-6'>
          <div className='flex-1 overflow-y-auto min-h-0 px-3 sm:px-6'>
            <div className='space-y-4 pb-10 pt-10'>
              <Skeleton className='h-48 w-full' />
              <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                <Skeleton className='h-32 w-full' />
                <Skeleton className='h-32 w-full' />
                <Skeleton className='h-32 w-full' />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='relative h-full flex flex-col'>
      <div className='absolute inset-0 bg-slate-900/85 -z-20' />

      <div className='relative z-10 flex flex-col h-full mt-4 sm:mt-6'>
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: shouldReduceMotion ? 0.1 : 0.4,
            ease: 'easeOut',
          }}
          className='flex-shrink-0 px-3 sm:px-6 mb-4'
        >
          <div className='text-center space-y-2'>
            <h2 className='text-xl font-bold bg-gradient-to-r from-orange-300 via-red-300 to-orange-300 bg-clip-text text-transparent'>
              {t('page.title', 'dailyChallenges')}
            </h2>
            <p className='text-slate-400 text-sm'>
              {t('page.subtitle', 'dailyChallenges')}
            </p>
          </div>
        </motion.div>

        <div className='flex-1 overflow-y-auto min-h-0 px-3 sm:px-6'>
          <motion.div
            variants={containerVariants}
            initial='hidden'
            animate='show'
            className='space-y-6 pb-10'
          >
            {/* Today's Challenge */}
            {todayChallenge && (
              <motion.div variants={itemVariants}>
                <Card className='bg-slate-800/50 border-slate-700 overflow-hidden'>
                  <div
                    className={`h-2 bg-gradient-to-r ${getChallengeTypeColor(todayChallenge.type)}`}
                  />

                  <CardHeader className='pb-4'>
                    <div className='flex items-center justify-between'>
                      <div className='flex items-center gap-3'>
                        {(() => {
                          const IconComponent = getChallengeTypeIcon(
                            todayChallenge.type
                          );
                          return (
                            <div
                              className={`w-12 h-12 rounded-full bg-gradient-to-br ${getChallengeTypeColor(todayChallenge.type)} flex items-center justify-center`}
                            >
                              <IconComponent className='w-6 h-6 text-white' />
                            </div>
                          );
                        })()}
                        <div>
                          <CardTitle className='text-lg text-white'>
                            {todayChallenge.title}
                          </CardTitle>
                          <p className='text-sm text-slate-400'>
                            {getChallengeDescription(todayChallenge)}
                          </p>
                        </div>
                      </div>

                      <div className='text-right'>
                        <div className='flex items-center gap-2 text-orange-300'>
                          <Gift className='w-4 h-4' />
                          <span className='font-bold'>
                            {todayChallenge.pointsReward} pts
                          </span>
                        </div>
                        <div className='text-xs text-slate-400 flex items-center gap-1 mt-1'>
                          <Clock className='w-3 h-3' />
                          {t('challenge.resetsIn', 'dailyChallenges')}{' '}
                          {getTimeUntilReset()}
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className='space-y-4'>
                    <div className='space-y-2'>
                      <div className='flex items-center justify-between text-sm'>
                        <span className='text-slate-400'>
                          {t('challenge.progress', 'dailyChallenges')}
                        </span>
                        <span className='text-white font-medium'>
                          {userChallenge?.progress || 0} /{' '}
                          {todayChallenge.target}
                        </span>
                      </div>
                      <Progress
                        value={getProgressPercentage()}
                        className='h-3'
                      />
                    </div>

                    {userChallenge?.isCompleted ? (
                      <div className='flex items-center justify-center gap-2 p-3 bg-green-500/20 border border-green-500/30 rounded-lg'>
                        <CheckCircle className='w-5 h-5 text-green-400' />
                        <span className='text-green-300 font-medium'>
                          {t('challenge.completed', 'dailyChallenges')}
                        </span>
                      </div>
                    ) : (
                      <div className='flex items-center justify-center gap-2 p-3 bg-orange-500/20 border border-orange-500/30 rounded-lg'>
                        <Flame className='w-5 h-5 text-orange-400' />
                        <span className='text-orange-300 font-medium'>
                          {getProgressPercentage().toFixed(0)}
                          {t('challenge.percentageComplete', 'dailyChallenges')}
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Recommended Music */}
            <motion.div variants={itemVariants}>
              <div className='space-y-4'>
                <h3 className='text-lg font-bold text-white flex items-center gap-2'>
                  <Star className='w-5 h-5 text-yellow-400' />
                  {t('recommended.title', 'dailyChallenges')}
                </h3>

                <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                  {(() => {
                    const filteredMusic = recommendedMusic.filter(
                      music => !music.isPremium && !music.isExclusive
                    );
                    return filteredMusic.map(music => (
                      <Card
                        key={String(music._id || music.songId)}
                        className='bg-slate-800/50 border-slate-700 group hover:bg-slate-800/70 transition-all duration-300'
                      >
                        <CardContent className='p-4 space-y-3'>
                          <div className='flex items-center gap-3'>
                            <div className='relative'>
                              <Image
                                src={music.imageUrl}
                                alt={music.title}
                                width={48}
                                height={48}
                                className='w-12 h-12 rounded-lg object-cover'
                                onError={(
                                  e: React.SyntheticEvent<HTMLImageElement>
                                ) => {
                                  const target = e.target as HTMLImageElement;
                                  target.style.display = 'none';
                                }}
                              />
                              {getPremiumBadge(music)}
                            </div>
                            <div className='flex-1 min-w-0'>
                              <h4
                                className='font-medium text-white truncate'
                                title={music.title}
                              >
                                {music.title}
                              </h4>
                              <p
                                className='text-sm text-slate-400 truncate'
                                title={music.artist}
                              >
                                {music.artist}
                              </p>
                            </div>
                          </div>

                          <div className='space-y-2'>
                            <div className='text-xs text-slate-400'>
                              {t('difficulty.label', 'dailyChallenges')}:{' '}
                              <span className='text-white font-medium'>
                                {getDifficultyLabel(music.difficulty)}
                              </span>
                            </div>
                            <div className='grid grid-cols-3 gap-1'>
                              {(['easy', 'medium', 'hard'] as Difficulty[]).map(
                                diff => (
                                  <Button
                                    key={diff}
                                    variant={
                                      selectedDifficulty === diff
                                        ? 'default'
                                        : 'outline'
                                    }
                                    size='sm'
                                    onClick={() => setSelectedDifficulty(diff)}
                                    className={`
                                  h-8 text-xs transition-all duration-200 ${
                                    selectedDifficulty === diff
                                      ? diff === 'easy'
                                        ? 'bg-gradient-to-br from-emerald-500 to-green-600 text-white border-0'
                                        : diff === 'medium'
                                          ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white border-0'
                                          : 'bg-gradient-to-br from-red-500 to-pink-600 text-white border-0'
                                      : 'bg-slate-800/50 border-slate-600/50 text-slate-300 hover:bg-slate-700/50'
                                  }
                                `}
                                  >
                                    {diff === 'easy'
                                      ? t('difficulty.easy', 'dailyChallenges')
                                      : diff === 'medium'
                                        ? t(
                                            'difficulty.medium',
                                            'dailyChallenges'
                                          )
                                        : t(
                                            'difficulty.hard',
                                            'dailyChallenges'
                                          )}
                                  </Button>
                                )
                              )}
                            </div>
                          </div>

                          <Button
                            onClick={() =>
                              onStartPreloaded(
                                music,
                                getDifficultyValue(music.difficulty)
                              )
                            }
                            className='w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white transition-all duration-300 text-sm'
                          >
                            <Play className='mr-2 h-4 w-4' />
                            {t('play.button', 'dailyChallenges')}
                          </Button>
                        </CardContent>
                      </Card>
                    ));
                  })()}
                </div>
              </div>
            </motion.div>

            {/* Challenge Tips */}
            <motion.div variants={itemVariants}>
              <Card className='bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-slate-700'>
                <CardHeader>
                  <CardTitle className='text-lg text-white flex items-center gap-2'>
                    <Trophy className='w-5 h-5 text-yellow-400' />
                    {t('challenge.tips', 'dailyChallenges')}
                  </CardTitle>
                </CardHeader>
                <CardContent className='space-y-3'>
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4 text-sm'>
                    <div className='space-y-2'>
                      <h4 className='font-medium text-orange-300'>
                        {t('tips.score.title', 'dailyChallenges')}
                      </h4>
                      <p className='text-slate-400'>
                        {t('types.score.tip', 'dailyChallenges')}
                      </p>
                    </div>
                    <div className='space-y-2'>
                      <h4 className='font-medium text-green-300'>
                        {t('tips.accuracy.title', 'dailyChallenges')}
                      </h4>
                      <p className='text-slate-400'>
                        {t('types.accuracy.tip', 'dailyChallenges')}
                      </p>
                    </div>
                    <div className='space-y-2'>
                      <h4 className='font-medium text-yellow-300'>
                        {t('tips.combo.title', 'dailyChallenges')}
                      </h4>
                      <p className='text-slate-400'>
                        {t('types.combo.tip', 'dailyChallenges')}
                      </p>
                    </div>
                    <div className='space-y-2'>
                      <h4 className='font-medium text-purple-300'>
                        {t('tips.rank.title', 'dailyChallenges')}
                      </h4>
                      <p className='text-slate-400'>
                        {t('types.rank_achievement.tip', 'dailyChallenges')}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
