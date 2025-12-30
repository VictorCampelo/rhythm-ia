import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Crown } from 'lucide-react';
import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useReducedMotion } from 'framer-motion';

interface PremiumNoticeProps {
  isLoggedIn: boolean;
}

export function PremiumNotice({ isLoggedIn }: PremiumNoticeProps) {
  const { t } = useIntl();
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();

  if (isLoggedIn) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: shouldReduceMotion ? 0 : 0.3,
        duration: shouldReduceMotion ? 0.1 : 0.4,
      }}
      className='flex-shrink-0 p-3 sm:p-4 mt-3 sm:mt-4'
    >
      <Card className='bg-gradient-to-r from-indigo-900/60 via-purple-900/60 to-pink-900/60 backdrop-blur-xl border-indigo-400/30 p-3 sm:p-4 text-center'>
        <motion.div
          animate={shouldReduceMotion ? {} : { rotate: [0, 8, -8, 0] }}
          transition={{
            duration: 2,
            repeat: Infinity,
            repeatDelay: 4,
            ease: 'easeInOut',
          }}
          className='flex items-center justify-center mb-2 sm:mb-3'
        >
          <Crown className='h-5 w-5 sm:h-6 sm:w-6 text-indigo-300' />
        </motion.div>
        <h4 className='text-sm sm:text-base font-bold text-indigo-200 mb-1.5 sm:mb-2'>
          {t('premium.title', 'songs.tabs.library')}
        </h4>
        <p className='text-xs sm:text-sm text-slate-300 mb-3 sm:mb-4'>
          {t('premium.description', 'songs.tabs.library')}
        </p>
        <Button
          onClick={() => router.push('/auth/signin')}
          size='sm'
          className='w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-400 hover:via-purple-400 hover:to-pink-400 text-white font-bold py-2 text-xs sm:text-sm transition-all duration-300'
        >
          {t('premium.loginButton', 'songs.tabs.library')}
        </Button>
      </Card>
    </motion.div>
  );
}
