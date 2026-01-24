'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

export function FloatingElements() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className='absolute inset-0 pointer-events-none overflow-hidden'>
      {/* Floating Circles - Indigo/Purple theme */}
      {[...Array(8)].map((_, i) => {
        const size = 40 + Math.random() * 60;
        const duration = 8 + Math.random() * 4;
        const delay = Math.random() * 2;
        const startX = Math.random() * 100;
        const startY = Math.random() * 100;

        return (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0 }}
            animate={{
              opacity: [0, 0.25, 0],
              scale: [0, 1, 0],
              x: [
                `${startX}%`,
                `${(startX + Math.random() * 20 - 10) % 100}%`,
                `${(startX + Math.random() * 20 - 10) % 100}%`,
              ],
              y: [
                `${startY}%`,
                `${(startY + Math.random() * 20 - 10) % 100}%`,
                `${(startY + Math.random() * 20 - 10) % 100}%`,
              ],
            }}
            transition={{
              duration,
              repeat: Infinity,
              delay,
              ease: 'easeInOut',
            }}
            className='absolute rounded-full'
            style={{
              left: `${startX}%`,
              top: `${startY}%`,
              width: `${size}px`,
              height: `${size}px`,
              background:
                'radial-gradient(circle, rgba(99, 102, 241, 0.15), transparent)',
              boxShadow: '0 0 15px rgba(99, 102, 241, 0.2)',
            }}
          />
        );
      })}

      {/* Floating Lines */}
      {[...Array(3)].map((_, i) => {
        const length = 100 + Math.random() * 150;
        const top = Math.random() * 80;
        const left = Math.random() * 80;

        return (
          <motion.div
            key={`line-${i}`}
            initial={{ opacity: 0, rotate: 0 }}
            animate={{
              opacity: [0, 0.15, 0],
              rotate: 360,
            }}
            transition={{
              duration: 20 + Math.random() * 10,
              repeat: Infinity,
              delay: Math.random() * 3,
              ease: 'linear',
            }}
            className='absolute'
            style={{
              width: '1px',
              height: `${length}px`,
              background:
                'linear-gradient(to bottom, transparent, rgba(99, 102, 241, 0.2), transparent)',
              top: `${top}%`,
              left: `${left}%`,
              transformOrigin: 'center',
            }}
          />
        );
      })}
    </div>
  );
}
