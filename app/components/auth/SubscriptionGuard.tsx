'use client';

import { Button } from '@/components/ui/button';
import { useUserData } from '@/contexts/UserDataContext';
import { RouteSecurity, getRouteSecurity } from '@/lib/config/routes';
import { motion } from 'framer-motion';
import { Crown, Loader2, Lock, Sparkles } from 'lucide-react';
import { signIn } from 'next-auth/react';
import { usePathname } from 'next/navigation';

export function SubscriptionGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, hasActiveSubscription, loading } = useUserData();
  const pathname = usePathname();
  const securityLevel = getRouteSecurity(pathname);

  // If loading, show spinner ONLY if we need to check auth/sub
  // For public routes, we might render immediately, but to avoid flash of content if logic is complex
  // let's wait for loading IF the route is not explicitly public.
  // actually, if it's public, just show it.
  if (securityLevel === RouteSecurity.PUBLIC) {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className='flex h-full min-h-[50vh] w-full items-center justify-center'>
        <div className='flex flex-col items-center gap-4'>
          <div className='relative flex h-16 w-16 items-center justify-center'>
            <div className='absolute inset-0 animate-spin-slow rounded-full border-b-2 border-t-2 border-primary opacity-20'></div>
            <div className='absolute inset-2 animate-spin-slow rounded-full border-b-2 border-t-2 border-accent opacity-40 direction-reverse'></div>
            <Loader2 className='h-8 w-8 animate-spin text-primary' />
          </div>
        </div>
      </div>
    );
  }

  // Check Authentication
  if (
    !isAuthenticated &&
    (securityLevel === RouteSecurity.AUTHENTICATED ||
      securityLevel === RouteSecurity.PREMIUM)
  ) {
    return (
      <div className='relative flex h-full w-full flex-col items-center justify-center overflow-hidden p-4 text-center'>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className='glass-panel z-10 flex max-w-md flex-col items-center gap-8 rounded-3xl p-12 shadow-2xl'
        >
          <div className='relative'>
            <div className='absolute -inset-4 rounded-full bg-primary/20 blur-xl'></div>
            <div className='glass-button flex h-20 w-20 items-center justify-center rounded-2xl'>
              <Lock className='h-10 w-10 text-primary' />
            </div>
          </div>

          <div className='space-y-2'>
            <h1 className='text-3xl font-bold tracking-tight text-white md:text-4xl'>
              Login Required
            </h1>
            <p className='text-muted-foreground'>
              Sign in to access this feature.
            </p>
          </div>

          <Button
            size='lg'
            onClick={() => signIn('google', { callbackUrl: pathname })}
            className='group relative h-14 w-full overflow-hidden rounded-xl bg-gradient-to-r from-primary to-accent text-lg font-bold text-white transition-all hover:scale-105 hover:shadow-[0_0_40px_-10px_rgba(168,85,247,0.5)]'
          >
            <span className='relative z-10 flex items-center justify-center gap-2'>
              Sign In with Google
            </span>
            <div className='absolute inset-0 -z-10 translate-y-full bg-white/20 transition-transform duration-300 group-hover:translate-y-0'></div>
          </Button>
        </motion.div>
      </div>
    );
  }

  // Check Premium
  if (securityLevel === RouteSecurity.PREMIUM && !hasActiveSubscription) {
    return (
      <div className='relative flex h-full w-full flex-col items-center justify-center overflow-hidden p-4 text-center'>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className='glass-panel z-10 flex max-w-lg flex-col items-center gap-8 rounded-3xl p-10 shadow-2xl border-primary/20'
        >
          <div className='relative'>
            <div className='absolute -inset-4 animate-pulse rounded-full bg-accent/20 blur-xl'></div>
            <div className='flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-accent/20 border border-white/10'>
              <Crown className='h-12 w-12 text-accent drop-shadow-[0_0_10px_rgba(247,37,133,0.5)]' />
            </div>
          </div>

          <div className='space-y-4'>
            <h1 className='text-3xl font-bold md:text-5xl'>
              <span className='bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent bg-300% animate-gradient-x'>
                Premium Required
              </span>
            </h1>
            <p className='text-lg text-muted-foreground'>
              Unlock the full experience with unlimited songs, exclusive
              features, and more.
            </p>
          </div>

          <div className='grid w-full gap-4 text-left'>
            {[
              'Unlimited Song Plays',
              'Create & Upload Your Own Music',
              'Exclusive Leaderboard Access',
              'Zero Ads',
            ].map(feature => (
              <div
                key={feature}
                className='flex items-center gap-3 rounded-lg bg-white/5 p-3 backdrop-blur-sm'
              >
                <Sparkles className='h-5 w-5 text-yellow-400' />
                <span className='font-medium'>{feature}</span>
              </div>
            ))}
          </div>

          <Button
            size='lg'
            onClick={() => (globalThis.location.href = '/store')}
            className='group relative mt-4 h-16 w-full overflow-hidden rounded-xl bg-white text-black transition-all hover:bg-gray-100 hover:scale-[1.02]'
          >
            <span className='relative z-10 flex items-center justify-center gap-2 text-xl font-black uppercase tracking-wide'>
              Get Premium
              <Sparkles className='h-5 w-5 animate-pulse text-yellow-500' />
            </span>
          </Button>

          <button
            onClick={() => signIn('google')}
            className='text-sm text-muted-foreground hover:text-white transition-colors'
          >
            Switch Account
          </button>
        </motion.div>
      </div>
    );
  }

  return <>{children}</>;
}
