'use client';
import { Music, Zap, Star, Headphones, Sparkles, Play } from 'lucide-react';
import { useEffect, useState } from 'react';

export function AnimatedBackground() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return (
      <div className='absolute inset-0 overflow-hidden'>
        <div className='absolute inset-0 bg-gradient-to-br from-purple-900/30 via-pink-900/20 to-blue-900/10'></div>
        <div className='absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.02)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)]'></div>
        <div className='absolute top-10 -left-24 w-72 h-72 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full opacity-30 mix-blend-screen filter blur-xl'></div>
        <div className='absolute -bottom-16 -right-20 w-72 h-72 bg-gradient-to-r from-pink-500 to-blue-500 rounded-full opacity-30 mix-blend-screen filter blur-xl'></div>
        <div className='absolute top-1/2 left-1/2 w-80 h-80 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full opacity-20 mix-blend-screen filter blur-2xl'></div>
      </div>
    );
  }

  return (
    <div className='absolute inset-0 overflow-hidden'>
      {/* Enhanced gradient overlay */}
      <div className='absolute inset-0 bg-gradient-to-br from-purple-900/30 via-pink-900/20 to-blue-900/10 animate-pulse'></div>
      
      {/* Grid pattern with improved mask */}
      <div className='absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.03)_1px,transparent_1px)] bg-[size:60px_60px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)]'></div>
      
      {/* Enhanced blob animations */}
      <div className='absolute top-10 -left-24 w-80 h-80 bg-gradient-to-r from-purple-500 via-pink-500 to-purple-600 rounded-full opacity-25 mix-blend-screen filter blur-xl animate-blob'></div>
      <div className='absolute -bottom-16 -right-20 w-80 h-80 bg-gradient-to-r from-pink-500 via-blue-500 to-pink-600 rounded-full opacity-25 mix-blend-screen filter blur-xl animate-blob animation-delay-2000'></div>
      <div className='absolute top-1/2 left-1/2 w-96 h-96 bg-gradient-to-r from-blue-400 via-purple-500 to-blue-600 rounded-full opacity-20 mix-blend-screen filter blur-2xl animate-blob animation-delay-4000'></div>
      
      {/* Additional floating blobs */}
      <div className='absolute top-1/4 right-1/4 w-64 h-64 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full opacity-15 mix-blend-screen filter blur-lg animate-blob animation-delay-1000'></div>
      <div className='absolute bottom-1/4 left-1/3 w-56 h-56 bg-gradient-to-r from-pink-400 to-blue-400 rounded-full opacity-15 mix-blend-screen filter blur-lg animate-blob animation-delay-3000'></div>
      
      {/* Enhanced floating icons with better positioning */}
      <div className='absolute top-20 left-20 animate-float-slow'>
        <Music className='w-8 h-8 text-purple-400/40 drop-shadow-lg' />
      </div>
      <div className='absolute top-40 right-32 animate-float-medium'>
        <Zap className='w-6 h-6 text-pink-400/40 drop-shadow-lg' />
      </div>
      <div className='absolute bottom-32 left-40 animate-float-fast'>
        <Music className='w-7 h-7 text-blue-400/40 drop-shadow-lg' />
      </div>
      <div className='absolute top-1/3 left-1/4 animate-float-slow animation-delay-1000'>
        <Star className='w-5 h-5 text-purple-400/30 drop-shadow-lg' />
      </div>
      <div className='absolute bottom-1/3 right-1/4 animate-float-medium animation-delay-2000'>
        <Headphones className='w-6 h-6 text-pink-400/30 drop-shadow-lg' />
      </div>
      <div className='absolute top-2/3 right-1/3 animate-float-fast animation-delay-3000'>
        <Sparkles className='w-4 h-4 text-blue-400/30 drop-shadow-lg' />
      </div>
      <div className='absolute top-1/2 left-1/3 animate-float-slow animation-delay-1500'>
        <Play className='w-5 h-5 text-purple-400/25 drop-shadow-lg' />
      </div>
      
      {/* Subtle light rays */}
      <div className='absolute inset-0 bg-gradient-to-b from-transparent via-purple-500/5 to-transparent'></div>
      <div className='absolute inset-0 bg-gradient-to-r from-transparent via-pink-500/5 to-transparent'></div>
      
      {/* Enhanced particle effects */}
      <div className='absolute top-1/4 left-1/4 w-1 h-1 bg-purple-400 rounded-full animate-ping opacity-60'></div>
      <div className='absolute top-3/4 right-1/4 w-1.5 h-1.5 bg-pink-400 rounded-full animate-ping animation-delay-1000 opacity-60'></div>
      <div className='absolute bottom-1/4 left-1/2 w-1 h-1 bg-blue-400 rounded-full animate-ping animation-delay-2000 opacity-60'></div>
      <div className='absolute top-1/2 right-1/3 w-1.5 h-1.5 bg-purple-400 rounded-full animate-ping animation-delay-3000 opacity-60'></div>
      
      {/* Subtle wave effect */}
      <div className='absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-purple-500/5 via-transparent to-transparent'></div>
      <div className='absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-blue-500/5 via-transparent to-transparent'></div>
    </div>
  );
}
