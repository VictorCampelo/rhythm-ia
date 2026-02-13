import { DailyChallenge, UserDailyChallenge } from '@/lib/types/collections';
import { motion } from 'framer-motion';
import { CheckCircle, Clock, Star, Target, Trophy, Zap } from 'lucide-react';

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
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div
        className={`relative bg-slate-900/40 border border-white/5 rounded-2xl overflow-hidden backdrop-blur-md transition-all duration-300 ${isCompleted ? 'ring-1 ring-green-500/30' : ''}`}
      >
        {/* Progress bar background (subtle) */}
        {!isCompleted && (
          <div className='absolute bottom-0 left-0 h-1 bg-white/5 w-full'>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              className={`h-full bg-gradient-to-r ${colors.gradient} shadow-[0_0_8px_rgba(255,255,255,0.2)]`}
            />
          </div>
        )}

        <div className='p-4'>
          <div className='flex items-center gap-4'>
            {/* Icon */}
            <div className='relative shrink-0'>
              <div
                className={`w-10 h-10 rounded-xl bg-gradient-to-br ${colors.gradient} flex items-center justify-center shadow-lg ${colors.glow}`}
              >
                <div className='text-white scale-75'>
                  {getChallengeTypeIcon(todayChallenge.type)}
                </div>
              </div>
              {isCompleted && (
                <div className='absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center border-2 border-slate-900'>
                  <CheckCircle className='w-2 h-2 text-white' />
                </div>
              )}
            </div>

            {/* Content */}
            <div className='flex-1 min-w-0'>
              <div className='flex items-center justify-between gap-2 mb-0.5'>
                <h3 className='text-sm font-bold text-white uppercase tracking-wider truncate'>
                  {todayChallenge.title}
                </h3>
                <div
                  className={`text-xs font-black ${colors.text} bg-white/5 px-2 py-0.5 rounded-lg border border-white/5`}
                >
                  +{todayChallenge.pointsReward} PTS
                </div>
              </div>
              <p className='text-xs text-slate-400 line-clamp-1'>
                {getChallengeDescription(todayChallenge)}
              </p>
            </div>
          </div>

          {/* Progress Info */}
          {!isCompleted && (
            <div className='mt-3 flex items-center justify-between text-[10px] uppercase tracking-widest font-bold'>
              <span className='text-slate-500'>Progresso</span>
              <span className={colors.text}>
                {userChallenge?.progress || 0} / {todayChallenge.target}
              </span>
            </div>
          )}

          {isCompleted && (
            <div className='mt-3 flex items-center gap-2 text-[10px] uppercase tracking-widest font-black text-green-400 bg-green-500/10 p-2 rounded-lg'>
              <CheckCircle size={12} />
              <span>Desafio Concluído!</span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
