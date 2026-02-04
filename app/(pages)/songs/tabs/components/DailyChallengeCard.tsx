import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { DailyChallenge, UserDailyChallenge } from '@/lib/types/collections';
import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import {
  CheckCircle,
  Clock,
  Flame,
  Sparkles,
  Star,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';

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
  const progressPercentage = getProgressPercentage();
  const isCompleted = userChallenge?.isCompleted;

  const getChallengeTypeIcon = (type: string) => {
    const iconClass = 'w-6 h-6 drop-shadow-lg';
    switch (type) {
      case 'score':
        return <Target className={iconClass} />;
      case 'accuracy':
        return <Star className={iconClass} />;
      case 'combo':
        return <Zap className={iconClass} />;
      case 'perfect_songs':
        return <Trophy className={iconClass} />;
      case 'play_time':
        return <Clock className={iconClass} />;
      case 'rank_achievement':
        return <Trophy className={iconClass} />;
      default:
        return <Target className={iconClass} />;
    }
  };

  const getChallengeTypeColor = (type: string) => {
    switch (type) {
      case 'score':
        return {
          gradient: 'from-blue-500 via-indigo-500 to-purple-600',
          glow: 'shadow-blue-500/30',
          bg: 'bg-blue-500/10',
          border: 'border-blue-500/30',
          text: 'text-blue-400',
        };
      case 'accuracy':
        return {
          gradient: 'from-emerald-400 via-green-500 to-teal-600',
          glow: 'shadow-emerald-500/30',
          bg: 'bg-emerald-500/10',
          border: 'border-emerald-500/30',
          text: 'text-emerald-400',
        };
      case 'combo':
        return {
          gradient: 'from-amber-400 via-orange-500 to-red-500',
          glow: 'shadow-orange-500/30',
          bg: 'bg-orange-500/10',
          border: 'border-orange-500/30',
          text: 'text-orange-400',
        };
      case 'perfect_songs':
        return {
          gradient: 'from-violet-400 via-purple-500 to-fuchsia-600',
          glow: 'shadow-purple-500/30',
          bg: 'bg-purple-500/10',
          border: 'border-purple-500/30',
          text: 'text-purple-400',
        };
      case 'play_time':
        return {
          gradient: 'from-cyan-400 via-sky-500 to-blue-600',
          glow: 'shadow-cyan-500/30',
          bg: 'bg-cyan-500/10',
          border: 'border-cyan-500/30',
          text: 'text-cyan-400',
        };
      case 'rank_achievement':
        return {
          gradient: 'from-rose-400 via-red-500 to-pink-600',
          glow: 'shadow-rose-500/30',
          bg: 'bg-rose-500/10',
          border: 'border-rose-500/30',
          text: 'text-rose-400',
        };
      default:
        return {
          gradient: 'from-slate-400 via-slate-500 to-slate-600',
          glow: 'shadow-slate-500/30',
          bg: 'bg-slate-500/10',
          border: 'border-slate-500/30',
          text: 'text-slate-400',
        };
    }
  };

  const colors = getChallengeTypeColor(todayChallenge.type);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    >
      <Card
        className={`relative bg-gradient-to-br from-slate-900/90 via-slate-800/90 to-slate-900/90 border border-slate-700/50 overflow-hidden backdrop-blur-xl shadow-2xl ${colors.glow}`}
      >
        {/* Animated background gradient */}
        <div
          className={`absolute inset-0 bg-gradient-to-br ${colors.gradient} opacity-5`}
        />

        {/* Top accent bar with glow */}
        <div className='relative'>
          <div
            className={`h-1 sm:h-1.5 bg-gradient-to-r ${colors.gradient} shadow-lg ${colors.glow}`}
          />
          <div
            className={`absolute inset-0 h-1 sm:h-1.5 bg-gradient-to-r ${colors.gradient} blur-sm opacity-60`}
          />
        </div>

        {/* Floating particles effect for completed challenges */}
        {isCompleted && (
          <div className='absolute inset-0 overflow-hidden pointer-events-none'>
            <motion.div
              animate={{ y: [-10, 10], opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className='absolute top-3 sm:top-4 right-6 sm:right-8'
            >
              <Sparkles className='w-3 h-3 sm:w-4 sm:h-4 text-yellow-400' />
            </motion.div>
            <motion.div
              animate={{ y: [10, -10], opacity: [0.2, 0.5, 0.2] }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: 1,
              }}
              className='absolute top-8 sm:top-12 right-12 sm:right-16'
            >
              <Sparkles className='w-2 h-2 sm:w-3 sm:h-3 text-yellow-300' />
            </motion.div>
          </div>
        )}

        <CardHeader className='relative pb-3 sm:pb-4 pt-4 sm:pt-6 px-3 sm:px-6'>
          <div className='flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4'>
            <div className='flex items-center gap-3 sm:gap-4'>
              {/* Icon container with glow effect */}
              <motion.div
                whileHover={{ scale: 1.05, rotate: 5 }}
                transition={{ type: 'spring', stiffness: 400 }}
                className='relative flex-shrink-0'
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${colors.gradient} rounded-xl sm:rounded-2xl blur-lg opacity-40`}
                />
                <div
                  className={`relative w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-xl sm:rounded-2xl bg-gradient-to-br ${colors.gradient} flex items-center justify-center shadow-xl ${colors.glow}`}
                >
                  <div className='text-white scale-75 sm:scale-90 md:scale-100'>
                    {getChallengeTypeIcon(todayChallenge.type)}
                  </div>
                </div>
                {isCompleted && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className='absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 bg-green-500 rounded-full flex items-center justify-center shadow-lg shadow-green-500/50'
                  >
                    <CheckCircle className='w-2.5 h-2.5 sm:w-3 sm:h-3 text-white' />
                  </motion.div>
                )}
              </motion.div>

              <div className='space-y-0.5 sm:space-y-1 min-w-0'>
                <h3 className='text-base sm:text-lg md:text-xl font-bold text-white tracking-tight truncate'>
                  {todayChallenge.title}
                </h3>
                <p className='text-xs sm:text-sm text-slate-400 leading-relaxed line-clamp-2 sm:max-w-md'>
                  {getChallengeDescription(todayChallenge)}
                </p>
              </div>
            </div>

            {/* Reward badge */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl ${colors.bg} border ${colors.border} backdrop-blur-sm self-start sm:self-auto flex-shrink-0`}
            >
              <Trophy className={`w-3 h-3 sm:w-4 sm:h-4 ${colors.text}`} />
              <span className={`font-bold text-sm sm:text-base ${colors.text}`}>
                +{todayChallenge.pointsReward}
              </span>
              <span className='text-slate-400 text-xs sm:text-sm'>pts</span>
            </motion.div>
          </div>
        </CardHeader>

        <CardContent className='relative space-y-3 sm:space-y-5 pb-4 sm:pb-6 px-3 sm:px-6'>
          {/* Progress section */}
          <div className='space-y-2 sm:space-y-3'>
            <div className='flex items-center justify-between'>
              <span className='text-xs sm:text-sm font-medium text-slate-400'>
                {t('challenge.progress', 'dailyChallenges')}
              </span>
              <div className='flex items-center gap-1.5 sm:gap-2'>
                <span className={`text-sm sm:text-lg font-bold ${colors.text}`}>
                  {userChallenge?.progress || 0}
                </span>
                <span className='text-slate-500'>/</span>
                <span className='text-slate-300 font-medium text-sm sm:text-base'>
                  {todayChallenge.target}
                </span>
              </div>
            </div>

            {/* Custom progress bar */}
            <div className='relative h-3 sm:h-4 bg-slate-700/50 rounded-full overflow-hidden border border-slate-600/30'>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercentage}%` }}
                transition={{ duration: 1, ease: 'easeOut', delay: 0.2 }}
                className={`absolute inset-y-0 left-0 bg-gradient-to-r ${colors.gradient} rounded-full`}
              />
              <div
                className={`absolute inset-y-0 left-0 bg-gradient-to-r ${colors.gradient} rounded-full blur-sm opacity-50`}
                style={{ width: `${progressPercentage}%` }}
              />
              {/* Shine effect */}
              <div
                className='absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent rounded-full'
                style={{
                  width: `${progressPercentage}%`,
                  animation: 'shimmer 2s infinite',
                }}
              />
            </div>
          </div>

          {/* Status indicator */}
          {isCompleted ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className='flex items-center justify-center gap-2 sm:gap-3 p-3 sm:p-4 bg-gradient-to-r from-green-500/20 via-emerald-500/20 to-green-500/20 border border-green-500/40 rounded-lg sm:rounded-xl backdrop-blur-sm shadow-lg shadow-green-500/10'
            >
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                <CheckCircle className='w-5 h-5 sm:w-6 sm:h-6 text-green-400' />
              </motion.div>
              <span className='text-green-300 font-semibold text-base sm:text-lg'>
                {t('challenge.completed', 'dailyChallenges')}
              </span>
              <Sparkles className='w-4 h-4 sm:w-5 sm:h-5 text-green-400' />
            </motion.div>
          ) : (
            <motion.div
              whileHover={{ scale: 1.01 }}
              className={`flex items-center justify-center gap-2 sm:gap-3 p-3 sm:p-4 ${colors.bg} border ${colors.border} rounded-lg sm:rounded-xl backdrop-blur-sm`}
            >
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <Flame className={`w-4 h-4 sm:w-5 sm:h-5 ${colors.text}`} />
              </motion.div>
              <span className={`${colors.text} font-semibold`}>
                <span className='text-xl sm:text-2xl font-bold'>
                  {progressPercentage.toFixed(0)}%
                </span>
                <span className='ml-1 text-xs sm:text-sm opacity-80'>
                  {t('challenge.percentageComplete', 'dailyChallenges')}
                </span>
              </span>
            </motion.div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
