'use client';
import { ArrowRight, Play, Sparkles } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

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
  const ButtonContent = () => (
    <span className='relative z-10 flex items-center gap-2'>
      <Play className='w-4 h-4 fill-current' />
      <span>{buttonText}</span>
      <ArrowRight className='w-4 h-4 group-hover:translate-x-1 transition-transform duration-300' />
    </span>
  );

  const buttonClasses =
    'group relative inline-flex items-center justify-center gap-2 px-8 py-3.5 text-base font-medium text-white overflow-hidden rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 before:absolute before:inset-0 before:bg-gradient-to-r before:from-purple-500 before:to-pink-500 before:opacity-0 before:transition-opacity before:duration-300 hover:before:opacity-100';

  return (
    <div className='h-screen w-full bg-gradient-to-br from-purple-950 via-purple-900 to-indigo-950 text-white flex items-center justify-center overflow-hidden relative'>
      <div className='flex flex-col items-center space-y-10 px-6 relative z-10 max-w-2xl text-center pt-14 pb-8'>
        {/* Logo with enhanced glow */}
        <div className='relative group cursor-pointer'>
          <div className='absolute inset-0 bg-gradient-to-r from-purple-500/60 via-pink-500/60 to-cyan-500/60 rounded-full blur-2xl opacity-60 group-hover:opacity-80 animate-pulse transition-opacity duration-500' />
          <div className='absolute inset-0 bg-gradient-to-r from-purple-400/30 to-pink-400/30 rounded-full blur-3xl opacity-40 animate-blob' />
          <div className='relative w-28 h-28 sm:w-32 sm:h-32'>
            <Image
              src='/Rhyffy.png'
              alt='Rhyffy Logo'
              width={200}
              height={200}
              className='w-full h-full object-contain drop-shadow-2xl group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 ease-out'
              priority
            />
          </div>
        </div>

        {/* Title with enhanced gradient */}
        <div className='space-y-2'>
          <h1 className='text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight bg-gradient-to-br from-white via-purple-200 to-pink-300 bg-clip-text text-transparent drop-shadow-sm'>
            {title}
          </h1>
          <div className='h-1 w-24 mx-auto bg-gradient-to-r from-transparent via-purple-500 to-transparent rounded-full' />
        </div>

        {/* Subtitle with better styling */}
        <p className='text-lg sm:text-xl text-gray-300/90 leading-relaxed max-w-lg font-light'>
          {subtitle}
        </p>

        {/* Enhanced CTA Button */}
        <div className='pt-2'>
          {onClick ? (
            <button onClick={onClick} className={buttonClasses}>
              <ButtonContent />
            </button>
          ) : (
            <Link href={href!}>
              <button className={buttonClasses}>
                <ButtonContent />
              </button>
            </Link>
          )}
        </div>

        {/* Decorative element */}
        <div className='flex items-center gap-2 text-gray-400/60 text-sm pt-4'>
          <div className='w-8 h-px bg-gradient-to-r from-transparent to-gray-500/50' />
          <Sparkles className='w-3 h-3' />
          <div className='w-8 h-px bg-gradient-to-l from-transparent to-gray-500/50' />
        </div>
      </div>
    </div>
  );
}
