import { useIntl } from '@/providers/IntlProvider';

interface CountdownScreenProps {
  countdown: number;
}

/**
 * Renders the countdown screen displayed before the game starts.
 * It shows a large, animated number that counts down to zero.
 * @param countdown - The current countdown number to display.
 */
export default function CountdownScreen({ countdown }: CountdownScreenProps) {
  const { t } = useIntl();
  return (
    <div className='fixed inset-0 bg-gradient-to-br from-slate-900 to-gray-900 text-white flex items-center justify-center'>
      <div className='text-center'>
        <div
          key={countdown}
          className='mb-4 text-8xl md:text-9xl font-bold text-white animate-in fade-in zoom-in-50 duration-500 drop-shadow-2xl'
        >
          {countdown}
        </div>
        <p className='text-xl md:text-2xl text-gray-300 animate-pulse font-semibold'>
          {t('countdownScreen.getReady', 'rhythmGame')}
        </p>
      </div>
    </div>
  );
}
