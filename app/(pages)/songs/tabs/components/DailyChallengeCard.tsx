import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, Flame, Target, Star, Zap, Trophy, Clock } from 'lucide-react';
import { DailyChallenge, UserDailyChallenge } from '@/lib/types/collections';
import { useIntl } from '@/providers/IntlProvider';

interface DailyChallengeCardProps {
  todayChallenge: DailyChallenge;
  userChallenge: UserDailyChallenge | null;
  getProgressPercentage: () => number;
  getChallengeDescription: (challenge: DailyChallenge) => string;
}

export function DailyChallengeCard({
  todayChallenge,
  userChallenge,
  getProgressPercentage,
  getChallengeDescription,
}: DailyChallengeCardProps) {
  const { t } = useIntl();

  const getChallengeTypeIcon = (type: string) => {
    switch (type) {
      case 'score':
        return <Target className="w-6 h-6" />;
      case 'accuracy':
        return <Star className="w-6 h-6" />;
      case 'combo':
        return <Zap className="w-6 h-6" />;
      case 'perfect_songs':
        return <Trophy className="w-6 h-6" />;
      case 'play_time':
        return <Clock className="w-6 h-6" />;
      case 'rank_achievement':
        return <Trophy className="w-6 h-6" />;
      default:
        return <Target className="w-6 h-6" />;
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

  return (
    <Card className='bg-slate-800/50 border-slate-700 overflow-hidden'>
      <div
        className={`h-2 bg-gradient-to-r ${getChallengeTypeColor(todayChallenge.type)}`}
      />
      <CardHeader className='pb-4'>
        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-3'>
            <div
              className={`w-12 h-12 rounded-full bg-gradient-to-br ${getChallengeTypeColor(todayChallenge.type)} flex items-center justify-center`}
            >
              {getChallengeTypeIcon(todayChallenge.type)}
            </div>
            <div>
              <h3 className='text-lg font-bold text-white'>
                {todayChallenge.title}
              </h3>
              <p className='text-sm text-slate-400'>
                {getChallengeDescription(todayChallenge)}
              </p>
            </div>
          </div>
          <div className='text-right'>
            <div className='flex items-center gap-2 text-orange-300'>
              <span className='font-bold'>
                {todayChallenge.pointsReward} pts
              </span>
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
  );
}