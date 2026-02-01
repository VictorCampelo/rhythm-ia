import { useIntl } from '@/providers/IntlProvider';
import { Coins, Crown } from 'lucide-react';

interface StoreHeaderProps {
  userPoints: number;
  loading: boolean;
}

export function StoreHeader({ userPoints, loading }: StoreHeaderProps) {
  const { t } = useIntl();

  return (
    <div className='text-center mb-8'>
      <div className='flex items-center justify-center gap-2 mb-4'>
        <div className='p-3 bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-full border border-purple-500/30'>
          <Crown className='w-8 h-8 text-yellow-400' />
        </div>
      </div>
      <h1 className='text-3xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent'>
        {t('title', 'store')}
      </h1>
      <p className='text-muted-foreground mt-2 max-w-2xl mx-auto'>
        {t('subtitle', 'store')}
      </p>

      <div className='mt-6 inline-flex items-center gap-4 px-6 py-4 bg-slate-800/50 rounded-xl border border-slate-700/50'>
        <div className='flex items-center gap-2'>
          <Coins className='w-6 h-6 text-yellow-400' />
          <span className='text-2xl font-bold text-yellow-400'>
            {loading ? '...' : userPoints.toLocaleString()}
          </span>
        </div>
        <div className='h-8 w-px bg-slate-600' />
        <div className='text-left'>
          <div className='text-sm text-muted-foreground'>
            {t('pointsBalance', 'store')}
          </div>
          <div className='text-xs text-slate-400'>
            {t('earnPointsByPlaying', 'store')}
          </div>
        </div>
      </div>
    </div>
  );
}
