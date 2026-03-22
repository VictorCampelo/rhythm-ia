'use client';

import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import {
  Heart,
  Laptop,
  Music,
  Rocket,
  Shield,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';
import Image from 'next/image';

export default function AboutPage() {
  const { t } = useIntl();

  const values = [
    {
      title: t('values.fidelity.title', 'about'),
      icon: Zap,
      color: 'text-blue-400',
      content: t('values.fidelity.content', 'about'),
    },
    {
      title: t('values.freedom.title', 'about'),
      icon: Music,
      color: 'text-primary',
      content: t('values.freedom.content', 'about'),
    },
    {
      title: t('values.community.title', 'about'),
      icon: Users,
      color: 'text-green-400',
      content: t('values.community.content', 'about'),
    },
  ];

  return (
    <div className='min-h-screen bg-slate-950 text-white selection:bg-primary/30 pt-32 pb-40 px-6 overflow-hidden relative'>
      {/* Dynamic Background Decor */}
      <div className='absolute inset-0 pointer-events-none'>
        <div className='absolute top-0 right-0 w-[600px] h-[600px] bg-primary/10 blur-[180px] rounded-full animate-float opacity-30' />
        <div
          className='absolute bottom-0 left-0 w-[600px] h-[600px] bg-accent/10 blur-[180px] rounded-full animate-float opacity-30'
          style={{ animationDelay: '-3s' }}
        />
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-repeat opacity-[0.02]" />
      </div>

      <div className='max-w-6xl mx-auto space-y-40 relative z-10'>
        {/* Hero */}
        <div className='text-center space-y-10'>
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className='inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.03] border border-white/10 text-[10px] font-black tracking-[0.5em] text-primary uppercase backdrop-blur-md shadow-2xl'
          >
            <Shield size={12} />
            {t('badge', 'about')}
          </motion.div>

          <div className='space-y-6'>
            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className='text-6xl md:text-9xl font-black tracking-tighter leading-[0.8] uppercase grayscale hover:grayscale-0 transition-all duration-1000'
            >
              {t('title', 'about')} <br />
              <span className='bg-gradient-to-r from-primary via-white to-accent bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient-xl italic'>
                {t('highlight', 'about')}
              </span>
            </motion.h1>

            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className='text-white/40 text-xl md:text-3xl font-medium tracking-tight max-w-3xl mx-auto italic leading-relaxed'
            >
              {t('heroDescription', 'about')
                .split('{br}')
                .map((part, i, arr) => (
                  <span key={i}>
                    {part}
                    {i < arr.length - 1 && <br className='hidden md:block' />}
                  </span>
                ))}
            </motion.p>
          </div>
        </div>

        {/* Story Section */}
        <div className='grid grid-cols-1 md:grid-cols-2 gap-24 items-center'>
          <motion.div
            initial={{ x: -50, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            viewport={{ once: true }}
            className='relative aspect-square rounded-[4rem] overflow-hidden border border-white/5 group shadow-2xl bg-slate-900/40 backdrop-blur-3xl'
          >
            <div className='absolute inset-0 bg-gradient-to-br from-primary/30 to-accent/30 opacity-20 transition-opacity group-hover:opacity-40' />
            <div className='absolute inset-0 flex items-center justify-center p-20 transform group-hover:scale-105 transition-transform duration-1000'>
              <Image
                src='/Rhyffy.png'
                alt='Rhyffy Core'
                width={400}
                height={400}
                className='object-contain opacity-80 filter drop-shadow-[0_0_50px_rgba(168,85,247,0.3)]'
              />
            </div>
            {/* Visual audio waves decoration */}
            <div className='absolute bottom-10 inset-x-10 h-20 flex items-end gap-1 opacity-20'>
              {Array.from({ length: 40 }).map((_, i) => (
                <div
                  key={i}
                  className='flex-1 bg-white rounded-full animate-bounce'
                  style={{
                    height: `${Math.random() * 100}%`,
                    animationDelay: `${i * 0.05}s`,
                  }}
                />
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ x: 50, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            viewport={{ once: true }}
            className='space-y-10'
          >
            <div className='space-y-4'>
              <div className='w-12 h-1 bg-primary rounded-full' />
              <h2 className='text-4xl md:text-5xl font-black tracking-tight uppercase leading-none'>
                {t('experience.title', 'about')}
              </h2>
            </div>

            <div className='space-y-8 text-white/50 text-xl leading-relaxed font-light'>
              <p>{t('experience.p1', 'about')}</p>
              <p>{t('experience.p2', 'about')}</p>
            </div>

            <div className='flex gap-8 pt-4'>
              <div className='flex flex-col gap-2'>
                <span className='text-3xl font-black text-white'>2026</span>
                <span className='text-[10px] uppercase font-bold tracking-widest text-primary'>
                  {t('experience.founding', 'about')}
                </span>
              </div>
              <div className='w-px h-12 bg-white/10' />
              <div className='flex flex-col gap-2'>
                <span className='text-3xl font-black text-white'>∞</span>
                <span className='text-[10px] uppercase font-bold tracking-widest text-primary'>
                  {t('experience.potential', 'about')}
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Technical Vision Section */}
        <section className='space-y-24 py-20 relative'>
          <div className='text-center space-y-4 relative z-10'>
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              className='inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-accent/10 border border-accent/20 text-[10px] font-black tracking-[0.4em] text-accent uppercase mb-4'
            >
              <Laptop size={12} />
              {t('technicalEdge.engineBadge', 'about')}
            </motion.div>
            <h2 className='text-5xl md:text-7xl font-black tracking-tighter uppercase italic'>
              {t('technicalEdge.title', 'about')}
            </h2>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-10 relative z-10'>
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              className='p-12 rounded-[3.5rem] bg-white/[0.02] border border-white/5 hover:border-primary/30 transition-all duration-700 group overflow-hidden relative'
            >
              <div className='absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity'>
                <Music size={120} />
              </div>
              <h3 className='text-2xl md:text-3xl font-black tracking-tight text-primary mb-8 uppercase italic'>
                {t('technicalEdge.decomposition.title', 'about')}
              </h3>
              <p className='text-white/40 text-lg leading-relaxed font-light'>
                {t('technicalEdge.decomposition.content', 'about')}
              </p>
            </motion.div>

            <motion.div
              initial={{ y: 40, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className='p-12 rounded-[3.5rem] bg-white/[0.02] border border-white/5 hover:border-accent/30 transition-all duration-700 group overflow-hidden relative'
            >
              <div className='absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity'>
                <Rocket size={120} />
              </div>
              <h3 className='text-2xl md:text-3xl font-black tracking-tight text-accent mb-8 uppercase italic'>
                {t('technicalEdge.feedback.title', 'about')}
              </h3>
              <p className='text-white/40 text-lg leading-relaxed font-light'>
                {t('technicalEdge.feedback.content', 'about')}
              </p>
            </motion.div>
          </div>
        </section>

        {/* Values */}
        <div className='grid grid-cols-1 md:grid-cols-3 gap-8'>
          {values.map((v, i) => (
            <motion.div
              key={v.title}
              initial={{ y: 30, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className='p-10 rounded-[3rem] bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] hover:scale-[1.02] transition-all duration-500 group relative overflow-hidden'
            >
              <div
                className={`p-4 w-fit rounded-2xl bg-white/[0.03] border border-white/5 ${v.color} mb-8 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-500 shadow-xl`}
              >
                <v.icon size={28} />
              </div>
              <h3 className='text-2xl font-black mb-4 tracking-tight uppercase italic'>
                {v.title}
              </h3>
              <p className='text-white/40 text-base leading-relaxed font-light'>
                {v.content}
              </p>

              <div
                className={`absolute -bottom-10 -right-10 w-32 h-32 blur-[60px] opacity-10 rounded-full transition-opacity group-hover:opacity-30 ${v.color === 'text-primary' ? 'bg-primary' : v.color === 'text-blue-400' ? 'bg-blue-400' : 'bg-green-400'}`}
              />
            </motion.div>
          ))}
        </div>

        {/* Team CTA */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          className='p-24 rounded-[5rem] bg-gradient-to-br from-primary/10 via-transparent to-white/[0.02] border border-white/5 text-center space-y-12 relative overflow-hidden group'
        >
          <div className='absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-1000' />

          <div className='space-y-6 relative z-10'>
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 4 }}
              className='w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-8 shadow-2xl'
            >
              <Heart className='text-primary' size={32} fill='currentColor' />
            </motion.div>

            <h2 className='text-5xl md:text-7xl font-black tracking-tighter uppercase italic'>
              {t('join.title', 'about')}
            </h2>
            <p className='text-white/30 text-2xl max-w-2xl mx-auto font-medium tracking-tight italic'>
              {t('join.description', 'about')}
            </p>
          </div>

          <div className='pt-8 relative z-10'>
            <button className='px-12 py-5 rounded-2xl bg-white text-black font-black hover:bg-primary hover:text-white transition-all duration-500 uppercase tracking-[0.3em] text-sm shadow-2xl hover:scale-105 active:scale-95'>
              {t('join.button', 'about')}{' '}
              <Rocket className='inline-block ml-2 mb-1' size={18} />
            </button>
          </div>

          {/* Decorative floating particles */}
          <Sparkles
            className='absolute top-10 left-10 text-primary/20 animate-pulse'
            size={40}
          />
          <Sparkles
            className='absolute bottom-10 right-10 text-accent/20 animate-pulse'
            style={{ animationDelay: '1s' }}
            size={30}
          />
        </motion.div>
      </div>
    </div>
  );
}
