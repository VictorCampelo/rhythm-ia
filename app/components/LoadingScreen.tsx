'use client';

import { Music, Headphones, Zap, Sparkles } from 'lucide-react';
import Image from 'next/image';
import { useIntl } from '@/providers/IntlProvider';

interface LoadingScreenProps {
  analysis: string;
  progress: number;
}

const LoadingIcon = () => (
  <div className='relative w-28 h-28'>
    {[...Array(3)].map((_, i) => (
      <div
        key={i}
        className='absolute inset-0 rounded-full border-2 border-transparent animate-spin'
        style={{
          animationDelay: `${i * 0.3}s`,
          animationDuration: `${2 + i * 0.5}s`,
          borderImage: `linear-gradient(${45 + i * 120}deg, #ec4899, #8b5cf6, #3b82f6) 1`,
        }}
      >
        <div className='w-full h-full rounded-full border-2 border-transparent bg-gradient-to-r from-pink-500/30 via-purple-500/30 to-blue-500/30'></div>
      </div>
    ))}

    <div className='absolute inset-5 bg-gradient-to-br from-pink-600 via-purple-600 to-blue-600 rounded-full animate-pulse shadow-xl'>
      <div className='absolute inset-1 bg-slate-900 rounded-full flex items-center justify-center'>
        <Music
          className='w-7 h-7 text-pink-400 animate-bounce'
          suppressHydrationWarning
        />
      </div>
    </div>

    <Sparkles
      className='absolute -top-3 -right-3 w-5 h-5 text-yellow-400 animate-ping'
      suppressHydrationWarning
    />
    <Zap
      className='absolute -bottom-3 -left-3 w-5 h-5 text-orange-400 animate-pulse'
      suppressHydrationWarning
    />
  </div>
);

export default function LoadingScreen({
  analysis,
  progress,
}: LoadingScreenProps) {
  const { t } = useIntl();

  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-900 to-gray-900 text-white flex items-center justify-center relative overflow-hidden'>
      <div className='absolute inset-0 bg-gradient-to-br from-purple-900/20 via-pink-900/10 to-blue-900/20 animate-pulse'></div>
      <div className='absolute top-16 left-16 w-36 h-36 bg-pink-500/20 rounded-full blur-3xl animate-bounce'></div>
      <div
        className='absolute bottom-16 right-16 w-44 h-44 bg-purple-500/20 rounded-full blur-3xl animate-pulse'
        style={{ animationDelay: '1s' }}
      ></div>
      <div
        className='absolute top-32 right-32 w-24 h-24 bg-blue-500/20 rounded-full blur-2xl animate-ping'
        style={{ animationDelay: '2s' }}
      ></div>

      <div className='relative z-10 flex flex-col items-center justify-center space-y-8 p-8'>
        <div className='mb-8'>
          <LoadingIcon />
        </div>

        <div className='text-center space-y-4'>
          <div className='flex items-center justify-center gap-4 mb-4'>
            <Headphones
              className='w-7 h-7 text-pink-400 animate-bounce'
              suppressHydrationWarning
            />
            <p className='text-3xl font-bold bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 bg-clip-text text-transparent'>
              {analysis || t('loadingScreen.detectingBeats', 'loadingScreen')}
            </p>
            <Music
              className='w-7 h-7 text-purple-400 animate-spin'
              style={{ animationDuration: '3s' }}
              suppressHydrationWarning
            />
          </div>
          <p className='text-lg text-gray-300 animate-pulse font-medium'>
            {t('loadingScreen.preparingStage', 'loadingScreen')}
          </p>
        </div>

        <div className='w-full max-w-md'>
          <div className='relative h-4 bg-gray-800/50 rounded-full overflow-hidden shadow-inner border border-gray-700/50 mb-4'>
            <div
              className='h-full bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 transition-all duration-500 ease-out rounded-full shadow-lg relative'
              style={{ width: `${progress}%` }}
            >
              <div className='absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse rounded-full'></div>
              <div className='absolute inset-0 bg-gradient-to-r from-purple-400/50 via-pink-400/50 to-blue-400/50 blur-sm rounded-full'></div>
            </div>
          </div>

          <div className='flex justify-between items-center text-sm mb-4'>
            <div className='flex items-center gap-3'>
              <div className='w-2.5 h-2.5 bg-purple-400 rounded-full animate-pulse'></div>
              <span className='text-purple-300 font-semibold text-base'>
                {progress}%
              </span>
            </div>
            <span className='text-gray-300 font-medium'>
              {progress < 30
                ? t('loadingScreen.processingAudio', 'loadingScreen')
                : progress < 70
                  ? t('loadingScreen.analyzingRhythm', 'loadingScreen')
                  : t('loadingScreen.almostReady', 'loadingScreen')}
            </span>
          </div>

          <div className='flex justify-center gap-3'>
            {[0, 1, 2, 3].map(stage => (
              <div
                key={stage}
                className={`w-3 h-3 rounded-full transition-all duration-500 ${
                  progress > stage * 25
                    ? 'bg-gradient-to-r from-purple-400 to-pink-400 scale-110 shadow-lg'
                    : 'bg-gray-600 scale-100'
                }`}
              ></div>
            ))}
          </div>
        </div>

        <div className='absolute bottom-8 left-1/2 transform -translate-x-1/2 flex items-center gap-3'>
          <div className='relative w-8 h-8'>
            <Image
              src='/Rhyffy.png'
              alt='Rhyffy Logo'
              width={32}
              height={32}
              className='w-full h-full object-contain'
              priority
            />
          </div>
          <span className='text-sm text-gray-400 font-medium'>Rhyffy</span>
        </div>
      </div>
    </div>
  );
}
