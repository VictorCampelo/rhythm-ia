'use client';
import Link from 'next/link';
import { Play } from 'lucide-react';
import { AnimatedBackground } from '@/components/layout/AnimatedBackground';
import { useIntl } from '@/providers/IntlProvider';

interface HeroProps {
  title: string;
  subtitle: string;
  buttonText: string;
  href?: string;
  onClick?: () => void;
}

export default function Hero({
  title,
  subtitle,
  buttonText,
  href,
  onClick,
}: HeroProps) {
  const { t } = useIntl();

  return (
    <div className='min-h-screen w-full bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 text-white flex items-center justify-center text-center overflow-hidden relative'>
      <AnimatedBackground />

      <div className='flex flex-col items-center space-y-6 sm:space-y-8 px-4 sm:px-6'>
        {/* Enhanced title with better mobile scaling */}
        <h1 className='text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tighter bg-gradient-to-br from-white via-purple-200 to-pink-300 bg-clip-text text-transparent animate-fade-in-up'>
          <span className='block sm:inline'>{title}</span>
        </h1>

        {/* Subtitle with better readability */}
        <p className='max-w-2xl text-base sm:text-lg md:text-xl text-gray-300 leading-relaxed animate-fade-in-up animation-delay-300 px-4'>
          {subtitle}
        </p>

        {/* Enhanced CTA button */}
        <div className='animate-fade-in-up animation-delay-600'>
          {onClick ? (
            <button
              onClick={onClick}
              className='group relative inline-flex items-center justify-center gap-3 px-8 sm:px-10 py-4 sm:py-5 text-base sm:text-lg font-bold text-white bg-gradient-to-r from-purple-600 via-pink-600 to-purple-700 rounded-2xl overflow-hidden transition-all duration-500 ease-out hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/50 transform-gpu backdrop-blur-sm border border-purple-400/20'
            >
              <span className='absolute inset-0 bg-gradient-to-r from-pink-600 via-purple-600 to-orange-500 opacity-0 transition-opacity duration-500 group-hover:opacity-100'></span>
              <span className='absolute inset-0 bg-white/10 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left'></span>
              <Play className='w-5 h-5 relative z-10 group-hover:scale-110 transition-transform duration-300' />
              <span className='relative z-10'>{buttonText}</span>
            </button>
          ) : (
            <Link href={href!}>
              <button className='group relative inline-flex items-center justify-center gap-3 px-8 sm:px-10 py-4 sm:py-5 text-base sm:text-lg font-bold text-white bg-gradient-to-r from-purple-600 via-pink-600 to-purple-700 rounded-2xl overflow-hidden transition-all duration-500 ease-out hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/50 transform-gpu backdrop-blur-sm border border-purple-400/20'>
                <span className='absolute inset-0 bg-gradient-to-r from-pink-600 via-purple-600 to-orange-500 opacity-0 transition-opacity duration-500 group-hover:opacity-100'></span>
                <span className='absolute inset-0 bg-white/10 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left'></span>
                <Play className='w-5 h-5 relative z-10 group-hover:scale-110 transition-transform duration-300' />
                <span className='relative z-10'>{buttonText}</span>
              </button>
            </Link>
          )}
        </div>

        {/* Pulse indicator */}
        <div className='animate-fade-in-up animation-delay-800'>
          <div
            className='w-2 h-2 bg-purple-400 rounded-full animate-ping'
            title={t('layout.hero.pulseIndicator')}
          ></div>
        </div>
      </div>

      {/* Bottom gradient fade */}
      <div className='absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-slate-950 to-transparent'></div>
    </div>
  );
}
