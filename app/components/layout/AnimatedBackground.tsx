'use client';
import { Music, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';

export function AnimatedBackground() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return (
      <div className='absolute inset-0 overflow-hidden'>
        <div className='absolute inset-0 bg-gradient-to-br from-purple-900/30 via-pink-900/20 to-orange-900/10'></div>
        <div className='absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.02)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)]'></div>
        <div className='absolute top-10 -left-24 w-72 h-72 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full opacity-30 mix-blend-screen filter blur-xl'></div>
        <div className='absolute -bottom-16 -right-20 w-72 h-72 bg-gradient-to-r from-pink-500 to-orange-500 rounded-full opacity-30 mix-blend-screen filter blur-xl'></div>
        <div className='absolute top-1/2 left-1/2 w-80 h-80 bg-gradient-to-r from-orange-400 to-red-500 rounded-full opacity-20 mix-blend-screen filter blur-2xl'></div>
      </div>
    );
  }

  return (
    <div className='absolute inset-0 overflow-hidden'>
      <div className='absolute inset-0 bg-gradient-to-br from-purple-900/30 via-pink-900/20 to-orange-900/10 animate-pulse'></div>
      <div className='absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.02)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)]'></div>
      <div className='absolute top-10 -left-24 w-72 h-72 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full opacity-30 mix-blend-screen filter blur-xl animate-blob'></div>
      <div className='absolute -bottom-16 -right-20 w-72 h-72 bg-gradient-to-r from-pink-500 to-orange-500 rounded-full opacity-30 mix-blend-screen filter blur-xl animate-blob animation-delay-2000'></div>
      <div className='absolute top-1/2 left-1/2 w-80 h-80 bg-gradient-to-r from-orange-400 to-red-500 rounded-full opacity-20 mix-blend-screen filter blur-2xl animate-blob animation-delay-4000'></div>
      <div className='absolute top-20 left-20 animate-bounce'>
        <Music className='w-8 h-8 text-purple-400/40' />
      </div>
      <div className='absolute top-40 right-32 animate-bounce animation-delay-1000'>
        <Zap className='w-6 h-6 text-pink-400/40' />
      </div>
      <div className='absolute bottom-32 left-40 animate-bounce animation-delay-2000'>
        <Music className='w-7 h-7 text-orange-400/40' />
      </div>
    </div>
  );
}
