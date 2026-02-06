'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useUserData } from '@/contexts/UserDataContext';
import { useIntl } from '@/providers/IntlProvider';
import { Coins, Flame, Gift, Sparkles, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export function DailyRewardModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [rewardData, setRewardData] = useState<{
    rewardAmount: number;
    streak: number;
  } | null>(null);
  const [isClaiming, setIsClaiming] = useState(false);
  const { isAuthenticated, refreshData } = useUserData();
  const { t } = useIntl();

  useEffect(() => {
    if (isAuthenticated) {
      checkReward();
    }
  }, [isAuthenticated]);

  const checkReward = async () => {
    try {
      const response = await fetch('/api/engagement/daily-reward');
      const data = await response.json();

      if (data.success && data.data.canClaim) {
        setRewardData({
          rewardAmount: data.data.rewardAmount,
          streak: data.data.streak,
        });
        setIsOpen(true);
      }
    } catch (error) {
      console.error('Error checking daily reward:', error);
    }
  };

  const handleClaim = async () => {
    setIsClaiming(true);
    try {
      const response = await fetch('/api/engagement/daily-reward', {
        method: 'POST',
      });
      const data = await response.json();

      if (data.success) {
        const successTitle = t('dailyReward.success', 'engagement').replace(
          '{amount}',
          data.data.rewardAmount.toString()
        );
        toast.success(successTitle);
        setIsOpen(false);
        await refreshData();
      } else {
        toast.error(data.error?.message || 'Failed to claim reward');
      }
    } catch (error) {
      console.error('Error claiming daily reward:', error);
      toast.error('An error occurred while claiming your reward');
    } finally {
      setIsClaiming(false);
    }
  };

  if (!rewardData) return null;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className='bg-gradient-to-b from-slate-900 via-slate-900 to-indigo-950 border-indigo-500/30 text-white w-[calc(100%-2rem)] max-w-[calc(100%-2rem)] sm:max-w-md mx-auto rounded-2xl p-4 sm:p-6'>
        <DialogHeader className='space-y-3'>
          {/* Ícone principal com animação */}
          <div className='relative mx-auto'>
            <div className='w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br from-indigo-500/30 to-purple-500/30 rounded-full flex items-center justify-center animate-pulse'>
              <div className='w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-indigo-500/40 to-purple-500/40 rounded-full flex items-center justify-center'>
                <Gift className='w-8 h-8 sm:w-10 sm:h-10 text-indigo-300' />
              </div>
            </div>
            {/* Estrelas decorativas */}
            <Star className='absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 text-yellow-400 animate-bounce' />
            <Star className='absolute -bottom-1 -left-1 w-3 h-3 sm:w-4 sm:h-4 text-yellow-300 animate-bounce delay-100' />
          </div>

          <DialogTitle className='text-xl sm:text-2xl font-bold text-center bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent'>
            {t('dailyReward.title', 'engagement')}
          </DialogTitle>
          <DialogDescription className='text-center text-slate-400 text-sm sm:text-base px-2'>
            {t('dailyReward.description', 'engagement')}
          </DialogDescription>
        </DialogHeader>

        <div className='py-4 sm:py-6 space-y-4 sm:space-y-6'>
          {/* Cards de recompensa */}
          <div className='grid grid-cols-2 gap-3 sm:gap-4'>
            {/* Card de Pontos */}
            <div className='bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/20 rounded-xl p-3 sm:p-4 text-center transform hover:scale-105 transition-transform'>
              <div className='flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 bg-yellow-500/20 rounded-xl mb-2 mx-auto'>
                <Coins className='w-5 h-5 sm:w-6 sm:h-6 text-yellow-500' />
              </div>
              <div className='text-2xl sm:text-3xl font-bold text-yellow-400'>
                +{rewardData.rewardAmount}
              </div>
              <div className='text-xs sm:text-sm text-slate-400 mt-1'>
                {t('dailyReward.points', 'engagement')}
              </div>
            </div>

            {/* Card de Streak */}
            <div className='bg-gradient-to-br from-orange-500/10 to-red-500/10 border border-orange-500/20 rounded-xl p-3 sm:p-4 text-center transform hover:scale-105 transition-transform'>
              <div className='flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 bg-orange-500/20 rounded-xl mb-2 mx-auto'>
                <Flame className='w-5 h-5 sm:w-6 sm:h-6 text-orange-500' />
              </div>
              <div className='text-2xl sm:text-3xl font-bold text-orange-400'>
                {rewardData.streak}
              </div>
              <div className='text-xs sm:text-sm text-slate-400 mt-1'>
                {t('dailyReward.streak', 'engagement')}
              </div>
            </div>
          </div>

          {/* Indicador de progresso de streak */}
          <div className='bg-slate-800/50 rounded-xl p-3 sm:p-4'>
            <div className='flex items-center justify-between mb-2'>
              <span className='text-xs sm:text-sm text-slate-400'>
                {t('dailyReward.streakProgress', 'engagement') ||
                  'Progresso da sequência'}
              </span>
              <span className='text-xs sm:text-sm font-medium text-indigo-400'>
                {rewardData.streak}/7
              </span>
            </div>
            <div className='flex gap-1 sm:gap-1.5'>
              {[...Array(7)].map((_, i) => (
                <div
                  key={i}
                  className={`flex-1 h-2 sm:h-2.5 rounded-full transition-all ${
                    i < rewardData.streak
                      ? 'bg-gradient-to-r from-indigo-500 to-purple-500'
                      : 'bg-slate-700'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Mensagem motivacional */}
          <div className='bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-3 sm:p-4 flex items-start gap-2 sm:gap-3'>
            <Sparkles className='w-4 h-4 sm:w-5 sm:h-5 text-indigo-400 mt-0.5 flex-shrink-0' />
            <p className='text-xs sm:text-sm text-slate-300 leading-relaxed'>
              {rewardData.streak > 1
                ? t('dailyReward.maintainStreak', 'engagement').replace(
                    '{count}',
                    rewardData.streak.toString()
                  )
                : t('dailyReward.startStreak', 'engagement')}
            </p>
          </div>

          {/* Botão de reivindicar */}
          <Button
            onClick={handleClaim}
            disabled={isClaiming}
            className='w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-700 hover:via-purple-700 hover:to-pink-700 text-white font-bold h-11 sm:h-12 text-sm sm:text-base rounded-xl shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all transform hover:scale-[1.02] active:scale-[0.98]'
          >
            {isClaiming ? (
              <span className='flex items-center gap-2'>
                <div className='w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin' />
                {t('dailyReward.claiming', 'engagement')}
              </span>
            ) : (
              <span className='flex items-center gap-2'>
                <Gift className='w-4 h-4 sm:w-5 sm:h-5' />
                {t('dailyReward.claim', 'engagement')}
              </span>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
