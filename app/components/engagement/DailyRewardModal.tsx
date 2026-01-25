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
import { Coins, Flame, Gift, Sparkles } from 'lucide-react';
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
      <DialogContent className='bg-slate-900 border-indigo-500/30 text-white sm:max-w-md'>
        <DialogHeader>
          <div className='mx-auto w-16 h-16 bg-indigo-500/20 rounded-full flex items-center justify-center mb-4'>
            <Gift className='w-8 h-8 text-indigo-400' />
          </div>
          <DialogTitle className='text-2xl font-bold text-center bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent'>
            {t('dailyReward.title', 'engagement')}
          </DialogTitle>
          <DialogDescription className='text-center text-slate-400'>
            {t('dailyReward.description', 'engagement')}
          </DialogDescription>
        </DialogHeader>

        <div className='py-6 space-y-6'>
          <div className='flex items-center justify-center gap-8'>
            <div className='text-center'>
              <div className='flex items-center justify-center w-12 h-12 bg-yellow-500/20 rounded-xl mb-2 mx-auto'>
                <Coins className='w-6 h-6 text-yellow-500' />
              </div>
              <div className='text-xl font-bold'>{rewardData.rewardAmount}</div>
              <div className='text-xs text-slate-500'>
                {t('dailyReward.points', 'engagement')}
              </div>
            </div>

            <div className='text-center'>
              <div className='flex items-center justify-center w-12 h-12 bg-orange-500/20 rounded-xl mb-2 mx-auto'>
                <Flame className='w-6 h-6 text-orange-500' />
              </div>
              <div className='text-xl font-bold'>
                {t('dailyReward.days', 'engagement').replace(
                  '{count}',
                  rewardData.streak.toString()
                )}
              </div>
              <div className='text-xs text-slate-500'>
                {t('dailyReward.streak', 'engagement')}
              </div>
            </div>
          </div>

          <div className='bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-4 flex items-start gap-3'>
            <Sparkles className='w-5 h-5 text-indigo-400 mt-0.5' />
            <p className='text-sm text-slate-300'>
              {rewardData.streak > 1
                ? t('dailyReward.maintainStreak', 'engagement').replace(
                    '{count}',
                    rewardData.streak.toString()
                  )
                : t('dailyReward.startStreak', 'engagement')}
            </p>
          </div>

          <Button
            onClick={handleClaim}
            disabled={isClaiming}
            className='w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold h-12'
          >
            {isClaiming
              ? t('dailyReward.claiming', 'engagement')
              : t('dailyReward.claim', 'engagement')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
