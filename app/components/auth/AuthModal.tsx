'use client';

import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { Crown, Lock, Sparkles } from 'lucide-react';
import { signIn } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import { createPortal } from 'react-dom';

type AuthModalType = 'login' | 'premium';

interface AuthModalProps {
  type: AuthModalType;
}

export function AuthModal({ type }: AuthModalProps) {
  const pathname = usePathname();

  const content =
    type === 'login' ? (
      <div className='fixed inset-0 z-[999999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm'>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className='relative w-full max-w-md'
        >
          <div className='bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl'>
            <div className='flex flex-col items-center gap-6 text-center'>
              <div className='relative'>
                <div className='absolute -inset-4 rounded-full bg-primary/20 blur-xl' />
                <div className='relative flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 border border-white/10'>
                  <Lock className='h-10 w-10 text-primary' />
                </div>
              </div>

              <div className='space-y-2'>
                <h1 className='text-3xl font-bold tracking-tight text-white'>
                  Login Required
                </h1>
                <p className='text-slate-400'>Sign in to access this feature</p>
              </div>

              <Button
                size='lg'
                onClick={() => signIn('google', { callbackUrl: pathname })}
                className='w-full h-14 text-lg font-semibold bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white rounded-xl'
              >
                Sign In with Google
              </Button>

              <button
                onClick={() => (globalThis.location.href = '/')}
                className='text-sm text-slate-400 hover:text-white transition-colors'
              >
                Back to Home
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    ) : (
      <div className='fixed inset-0 z-[999999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm'>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className='relative w-full max-w-lg'
        >
          <div className='bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl'>
            <div className='flex flex-col items-center gap-6 text-center'>
              <div className='relative'>
                <div className='absolute -inset-4 rounded-full bg-accent/20 blur-xl animate-pulse' />
                <div className='relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-accent/20 border border-white/10'>
                  <Crown className='h-12 w-12 text-accent' />
                </div>
              </div>

              <div className='space-y-2'>
                <h1 className='text-3xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent'>
                  Premium Required
                </h1>
                <p className='text-slate-400'>
                  Unlock the full experience with unlimited songs and exclusive
                  features
                </p>
              </div>

              <div className='w-full space-y-3'>
                {[
                  'Unlimited Song Plays',
                  'Create & Upload Your Own Music',
                  'Exclusive Leaderboard Access',
                  'Zero Ads',
                ].map(feature => (
                  <div
                    key={feature}
                    className='flex items-center gap-3 rounded-xl bg-white/5 p-4'
                  >
                    <Sparkles className='h-5 w-5 text-yellow-400 flex-shrink-0' />
                    <span className='font-medium text-white'>{feature}</span>
                  </div>
                ))}
              </div>

              <Button
                size='lg'
                onClick={() => (globalThis.location.href = '/store')}
                className='w-full h-14 text-lg font-semibold bg-white text-black hover:bg-gray-100 rounded-xl'
              >
                Get Premium
                <Sparkles className='h-5 w-5 ml-2 text-yellow-500' />
              </Button>

              <button
                onClick={() => signIn('google')}
                className='text-sm text-slate-400 hover:text-white transition-colors'
              >
                Switch Account
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );

  if (typeof window === 'undefined') return null;
  return createPortal(content, document.body);
}
