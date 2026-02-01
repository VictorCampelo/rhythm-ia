'use client';

import { Button } from '@/components/ui/button';
import { useUserData } from '@/contexts/UserDataContext';
import { motion } from 'framer-motion';
import { Music, Play, Sparkles, Trophy, Users } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  const { isAuthenticated } = useUserData();

  return (
    <div className='relative flex min-h-screen flex-col overflow-hidden'>
      {/* Background Ambience */}
      <div className='absolute inset-0 overflow-hidden pointer-events-none'>
        <div className='absolute -left-[10%] -top-[10%] h-[50vw] w-[50vw] rounded-full bg-primary/20 blur-[120px] filter animate-pulse-slow'></div>
        <div className='absolute -right-[10%] top-[20%] h-[40vw] w-[40vw] rounded-full bg-secondary/10 blur-[100px] filter animate-pulse-slow animation-delay-2000'></div>
        <div className='absolute bottom-0 left-[20%] h-[60vw] w-[60vw] rounded-full bg-accent/10 blur-[150px] filter animate-pulse-slow animation-delay-4000'></div>
      </div>

      {/* Hero Section */}
      <section className='relative flex flex-1 flex-col items-center justify-center gap-8 px-4 py-24 text-center'>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className='space-y-6 max-w-4xl'
        >
          <div className='inline-flex items-center rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-primary backdrop-blur-md'>
            <Sparkles className='mr-2 h-4 w-4' />
            <span className='font-medium'>The Ultimate Rhythm Experience</span>
          </div>

          <h1 className='text-5xl font-bold tracking-tight md:text-7xl lg:text-8xl'>
            FEEL THE{' '}
            <span className='bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent animate-gradient-x bg-[length:200%_auto]'>
              RHYTHM
            </span>
          </h1>

          <p className='mx-auto max-w-2xl text-xl text-muted-foreground md:text-2xl'>
            Master the beat, climb the leaderboards, and create your own musical
            legacy in a world where sound meets visual perfection.
          </p>

          <div className='flex flex-col items-center justify-center gap-4 pt-8 sm:flex-row'>
            <Link href={isAuthenticated ? '/songs' : '/auth/signin'}>
              <Button
                size='lg'
                className='h-16 rounded-full px-10 text-xl font-bold hover:scale-105 transition-transform shadow-[0_0_40px_-10px_rgba(168,85,247,0.5)]'
              >
                <Play className='mr-2 h-6 w-6 fill-current' />
                {isAuthenticated ? 'Play Now' : 'Start Playing Free'}
              </Button>
            </Link>

            {!isAuthenticated && (
              <Link href='/store'>
                <Button
                  variant='outline'
                  size='lg'
                  className='h-16 rounded-full px-10 text-xl font-bold hover:bg-white/5 border-white/20 backdrop-blur-sm'
                >
                  View Premium
                </Button>
              </Link>
            )}
          </div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section className='relative z-10 px-4 pb-24'>
        <div className='mx-auto grid max-w-6xl gap-6 md:grid-cols-3'>
          {[
            {
              icon: Music,
              title: 'Unlimited Music',
              desc: 'Access a vast library of tracks or upload your own favorites.',
              color: 'text-primary',
            },
            {
              icon: Trophy,
              title: 'Competitive Play',
              desc: 'Climb global leaderboards and prove your rhythmic mastery.',
              color: 'text-accent',
            },
            {
              icon: Users,
              title: 'Community Driven',
              desc: 'Share custom beatmaps and challenge friends in real-time.',
              color: 'text-secondary',
            },
          ].map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.2 }}
              viewport={{ once: true }}
              className='glass-panel group flex flex-col items-center gap-4 rounded-3xl p-8 text-center transition-all hover:-translate-y-2 hover:bg-white/5'
            >
              <div className={`rounded-2xl bg-white/5 p-4 ${feature.color}`}>
                <feature.icon className='h-8 w-8' />
              </div>
              <h3 className='text-xl font-bold'>{feature.title}</h3>
              <p className='text-muted-foreground'>{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
