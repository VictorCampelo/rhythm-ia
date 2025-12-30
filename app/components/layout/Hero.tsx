'use client';
import { Play } from 'lucide-react';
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
  return (
    <div className='min-h-screen w-full bg-gradient-to-br from-purple-950 via-purple-900 to-indigo-950 text-white flex items-center justify-center overflow-hidden relative'>
      {/* Subtle animated background */}
      <div className='absolute inset-0 opacity-30'>
        <div className='absolute top-20 left-10 w-2 h-2 bg-pink-400/40 rounded-full animate-pulse'></div>
        <div
          className='absolute top-40 right-20 w-1 h-1 bg-purple-400/40 rounded-full animate-pulse'
          style={{ animationDelay: '1s' }}
        ></div>
        <div
          className='absolute bottom-40 left-20 w-1.5 h-1.5 bg-blue-400/40 rounded-full animate-pulse'
          style={{ animationDelay: '2s' }}
        ></div>
        <div
          className='absolute bottom-20 right-10 w-2 h-2 bg-cyan-400/40 rounded-full animate-pulse'
          style={{ animationDelay: '0.5s' }}
        ></div>
      </div>

      {/* Main content */}
      <div className='flex flex-col items-center space-y-8 px-6 relative z-10 max-w-2xl text-center'>
        {/* Logo */}
        <div className='relative group'>
          <div className='absolute inset-0 bg-gradient-to-r from-purple-500/50 via-pink-500/50 to-cyan-500/50 rounded-full blur-xl opacity-60 animate-pulse'></div>
          <div className='relative w-24 h-24 sm:w-28 sm:h-28'>
            <Image
              src='/Rhyffy.png'
              alt='Rhyffy Logo'
              width={200}
              height={200}
              className='w-full h-full object-contain drop-shadow-xl group-hover:scale-105 transition-transform duration-300'
              priority
              suppressHydrationWarning
            />
          </div>
        </div>

        {/* Title */}
        <h1 className='text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight bg-gradient-to-br from-white via-purple-200 to-pink-300 bg-clip-text text-transparent'>
          {title}
        </h1>

        {/* Subtitle */}
        <p className='text-lg text-gray-300 leading-relaxed max-w-lg'>
          {subtitle}
        </p>

        {/* CTA Button */}
        <div className='relative group'>
          <div className='absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 rounded-full blur-md opacity-70 group-hover:opacity-100 transition-opacity duration-300'></div>

          {onClick ? (
            <button
              onClick={onClick}
              className='relative inline-flex items-center justify-center gap-3 px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 rounded-full transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/25'
            >
              <Play className='w-5 h-5' suppressHydrationWarning />
              <span>{buttonText}</span>
            </button>
          ) : (
            <Link href={href!}>
              <button className='relative inline-flex items-center justify-center gap-3 px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 rounded-full transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/25'>
                <Play className='w-5 h-5' suppressHydrationWarning />
                <span>{buttonText}</span>
              </button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
