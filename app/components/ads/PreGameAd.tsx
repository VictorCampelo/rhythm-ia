'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { AdSenseAd } from './AdSenseAd';
import { X, Timer } from 'lucide-react';
import { useIntl } from '@/providers/IntlProvider';

interface PreGameAdProps {
  onAdComplete: () => void;
  onSkip?: () => void;
  canSkip?: boolean;
  skipDelay?: number; // seconds
}

export function PreGameAd({
  onAdComplete,
  onSkip,
  canSkip = false,
  skipDelay = 5,
}: PreGameAdProps) {
  const [timeLeft, setTimeLeft] = useState(skipDelay);
  const [canSkipNow, setCanSkipNow] = useState(!canSkip);
  const { t } = useIntl();

  useEffect(() => {
    if (!canSkip) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setCanSkipNow(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [canSkip]);

  const handleSkip = () => {
    if (canSkipNow && onSkip) {
      onSkip();
    }
  };

  const handleAdComplete = () => {
    setTimeout(() => {
      onAdComplete();
    }, 1000);
  };

  return (
    <div className='fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center'>
      <div className='bg-card border border-border rounded-lg p-6 max-w-md w-full mx-4'>
        <div className='flex items-center justify-between mb-4'>
          <h3 className='text-lg font-semibold'>{t('beforeGame', 'ads')}</h3>
          {canSkip && (
            <Button
              variant='ghost'
              size='sm'
              onClick={handleSkip}
              disabled={!canSkipNow}
              className='flex items-center gap-2'
            >
              {canSkipNow ? (
                <>
                  <X size={16} />
                  {t('skip', 'ads')}
                </>
              ) : (
                <>
                  <Timer size={16} />
                  {timeLeft}s
                </>
              )}
            </Button>
          )}
        </div>

        <div className='mb-4'>
          <AdSenseAd
            adSlot='1234567890'
            adFormat='rectangle'
            className='min-h-[250px]'
          />
        </div>

        <div className='text-center'>
          <Button onClick={handleAdComplete} className='w-full'>
            {t('continue', 'ads')}
          </Button>
          <p className='text-xs text-muted-foreground mt-2'>
            {t('removeAdsInfo', 'ads')}
          </p>
        </div>
      </div>
    </div>
  );
}
