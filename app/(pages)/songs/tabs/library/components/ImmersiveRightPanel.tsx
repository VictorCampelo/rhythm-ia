'use client';

import { Music as MusicType } from '@/lib/types/collections';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { useEffect, useState } from 'react';

interface ImmersiveRightPanelProps {
  song: MusicType | null;
}

export function ImmersiveRightPanel({ song }: ImmersiveRightPanelProps) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (song?.imageUrl) {
      setLoaded(false);
      const timer = setTimeout(() => setLoaded(true), 300);
      return () => clearTimeout(timer);
    }
  }, [song?.imageUrl]);

  return (
    <div className='relative w-full h-full overflow-hidden'>
      {/* Base Background with Song Image */}
      {song?.imageUrl && (
        <motion.div
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: loaded ? 0.4 : 0.3, scale: 1 }}
          transition={{ duration: 0.8 }}
          className='absolute inset-0'
        >
          <Image
            src={song.imageUrl}
            alt={song.title || 'Background'}
            fill
            className='object-cover'
            priority
          />
          <div className='absolute inset-0 bg-gradient-to-br from-blue-900/60 via-slate-900/70 to-blue-900/60' />
        </motion.div>
      )}

      {/* Fragmented Glass Shards Effect */}
      <div className='absolute inset-0 pointer-events-none'>
        {/* Large Fragment 1 - Upper Left */}
        <motion.div
          initial={{ opacity: 0, x: -100, rotate: -25 }}
          animate={{ opacity: 0.4, x: 0, rotate: -25 }}
          transition={{ duration: 1.2, delay: 0.2 }}
          className='absolute top-0 left-0 w-[45%] h-[55%]'
          style={{
            clipPath: 'polygon(0 0, 100% 0, 85% 100%, 0 75%)',
            background:
              'linear-gradient(135deg, rgba(59, 130, 246, 0.3), rgba(99, 102, 241, 0.2))',
            backdropFilter: 'blur(30px)',
            border: '2px solid rgba(99, 102, 241, 0.4)',
            boxShadow: 'inset 0 0 50px rgba(99, 102, 241, 0.2)',
          }}
        />

        {/* Large Fragment 2 - Upper Right */}
        <motion.div
          initial={{ opacity: 0, x: 100, rotate: 25 }}
          animate={{ opacity: 0.35, x: 0, rotate: 25 }}
          transition={{ duration: 1.2, delay: 0.4 }}
          className='absolute top-0 right-0 w-[40%] h-[50%]'
          style={{
            clipPath: 'polygon(15% 0, 100% 0, 100% 100%, 0 100%)',
            background:
              'linear-gradient(225deg, rgba(139, 92, 246, 0.3), rgba(236, 72, 153, 0.2))',
            backdropFilter: 'blur(30px)',
            border: '2px solid rgba(139, 92, 246, 0.4)',
            boxShadow: 'inset 0 0 50px rgba(139, 92, 246, 0.2)',
          }}
        />

        {/* Medium Fragment 3 - Lower Left */}
        <motion.div
          initial={{ opacity: 0, y: 100, rotate: 15 }}
          animate={{ opacity: 0.3, y: 0, rotate: 15 }}
          transition={{ duration: 1.2, delay: 0.6 }}
          className='absolute bottom-0 left-[15%] w-[35%] h-[45%]'
          style={{
            clipPath: 'polygon(0 25%, 100% 0, 100% 100%, 0 100%)',
            background:
              'linear-gradient(45deg, rgba(59, 130, 246, 0.25), rgba(99, 102, 241, 0.15))',
            backdropFilter: 'blur(30px)',
            border: '2px solid rgba(59, 130, 246, 0.4)',
            boxShadow: 'inset 0 0 50px rgba(59, 130, 246, 0.2)',
          }}
        />

        {/* Medium Fragment 4 - Center Right */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
          animate={{ opacity: 0.25, scale: 1, rotate: -10 }}
          transition={{ duration: 1.2, delay: 0.8 }}
          className='absolute top-[30%] right-[10%] w-[30%] h-[40%]'
          style={{
            clipPath: 'polygon(20% 0, 100% 20%, 80% 100%, 0 80%)',
            background:
              'linear-gradient(180deg, rgba(139, 92, 246, 0.25), rgba(236, 72, 153, 0.15))',
            backdropFilter: 'blur(30px)',
            border: '2px solid rgba(139, 92, 246, 0.4)',
            boxShadow: 'inset 0 0 50px rgba(139, 92, 246, 0.2)',
          }}
        />

        {/* Small Fragments - Scattered */}
        {[...Array(8)].map((_, i) => {
          const size = 12 + Math.random() * 8;
          const top = Math.random() * 80;
          const left = Math.random() * 80;
          const rotation = Math.random() * 360;
          const points = [
            Math.random() * 30,
            Math.random() * 30,
            70 + Math.random() * 30,
            Math.random() * 30,
            70 + Math.random() * 30,
            70 + Math.random() * 30,
            Math.random() * 30,
            70 + Math.random() * 30,
          ];

          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0, rotate: 0 }}
              animate={{
                opacity: 0.2,
                scale: 1,
                rotate: rotation,
              }}
              transition={{
                duration: 0.8,
                delay: 1 + i * 0.1,
                ease: 'easeOut',
              }}
              className='absolute'
              style={{
                width: `${size}%`,
                height: `${size}%`,
                top: `${top}%`,
                left: `${left}%`,
                clipPath: `polygon(${points[0]}% ${points[1]}%, ${points[2]}% ${points[3]}%, ${points[4]}% ${points[5]}%, ${points[6]}% ${points[7]}%)`,
                background:
                  'linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(236, 72, 153, 0.15))',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(99, 102, 241, 0.3)',
                boxShadow: 'inset 0 0 30px rgba(99, 102, 241, 0.15)',
              }}
            />
          );
        })}
      </div>

      {/* Floating Numbers Background */}
      <div className='absolute inset-0 pointer-events-none'>
        {['0', '4', '7', '1', '3', '9'].map((num, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{
              opacity: [0, 0.15, 0],
            }}
            transition={{
              duration: 4 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
            className='absolute text-8xl font-black text-blue-500/10 select-none'
            style={{
              top: `${20 + Math.random() * 60}%`,
              left: `${10 + Math.random() * 80}%`,
              transform: `rotate(${Math.random() * 360}deg)`,
            }}
          >
            {num}
          </motion.div>
        ))}
      </div>

      {/* Bottom Right Info Overlay */}
      {song && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
          className='absolute bottom-6 right-6 max-w-sm'
        >
          <div className='bg-slate-900/80 backdrop-blur-xl rounded-xl p-4 border border-slate-700/50 shadow-2xl'>
            <p className='text-white text-sm mb-2'>
              {song.title} será desbloqueado em Lv.26
            </p>
            <button className='flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors'>
              <span>Explorar</span>
              <svg
                className='w-4 h-4'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z'
                />
              </svg>
            </button>
          </div>
        </motion.div>
      )}

      {/* Top Right Icons */}
      <div className='absolute top-4 right-4 flex items-center gap-3 z-10'>
        <button className='w-8 h-8 flex items-center justify-center text-white/80 hover:text-white transition-colors'>
          <svg
            className='w-5 h-5'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4'
            />
          </svg>
        </button>
        <button className='w-8 h-8 flex items-center justify-center text-white/80 hover:text-white transition-colors'>
          <svg
            className='w-5 h-5'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z'
            />
          </svg>
        </button>
        <button className='w-8 h-8 flex items-center justify-center text-white/80 hover:text-white transition-colors relative'>
          <svg
            className='w-5 h-5'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z'
            />
          </svg>
          <span className='absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-slate-900' />
        </button>
      </div>
    </div>
  );
}
