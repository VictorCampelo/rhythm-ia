'use client';

import { motion } from 'framer-motion';
import { Heart, Music, Users, Zap } from 'lucide-react';
import Image from 'next/image';

export default function AboutPage() {
  const values = [
    {
      title: 'Neural Fidelity',
      icon: Zap,
      content:
        'We push the boundaries of audio analysis using neural networks to ensure every note feels mathematically perfect yet artistically soul-stirring.',
    },
    {
      title: 'Creative Freedom',
      icon: Music,
      content:
        'The Rhyffy Studio is built for creators. We provide the tools to translate any frequency into a playable visual masterpiece.',
    },
    {
      title: 'Community First',
      icon: Users,
      content:
        'Rhythm is a universal language. Our platform is designed to connect players and creators across the globe through shared resonance.',
    },
  ];

  return (
    <div className='min-h-screen bg-slate-950 text-white selection:bg-primary/30 pt-24 pb-32 px-6 overflow-hidden'>
      {/* Background Decor */}
      <div className='fixed inset-0 pointer-events-none opacity-20'>
        <div className='absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 blur-[150px] rounded-full animate-float' />
        <div
          className='absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent/10 blur-[150px] rounded-full animate-float'
          style={{ animationDelay: '-3s' }}
        />
      </div>

      <div className='max-w-5xl mx-auto space-y-32 relative z-10'>
        {/* Hero */}
        <div className='text-center space-y-8'>
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className='inline-block px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-black tracking-[0.4em] text-primary uppercase'
          >
            The Rhyffy Protocol
          </motion.div>
          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className='text-6xl md:text-8xl font-black tracking-tighter leading-none'
          >
            BEYOND THE <br />
            <span className='bg-gradient-to-r from-primary via-white to-accent bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient-x italic'>
              MEASURE
            </span>
          </motion.h1>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className='text-white/40 text-xl md:text-2xl font-medium tracking-tight max-w-2xl mx-auto italic'
          >
            Founded in 2026, Rhyffy was born from a simple obsession:{' '}
            <br className='hidden md:block' />
            making rhythm tangible.
          </motion.p>
        </div>

        {/* Story Section */}
        <div className='grid grid-cols-1 md:grid-cols-2 gap-20 items-center'>
          <motion.div
            initial={{ x: -50, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            viewport={{ once: true }}
            className='relative aspect-square rounded-[3rem] overflow-hidden border border-white/10 group'
          >
            <div className='absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 transition-opacity group-hover:opacity-40' />
            <Image
              src='/Rhyffy.png'
              alt='Rhyffy Core'
              fill
              className='object-contain p-20 opacity-60 group-hover:scale-110 transition-transform duration-1000'
            />
          </motion.div>
          <motion.div
            initial={{ x: 50, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            viewport={{ once: true }}
            className='space-y-6'
          >
            <h2 className='text-4xl font-black tracking-tight'>
              OUR FREQUENCY
            </h2>
            <p className='text-white/50 text-lg leading-relaxed font-light'>
              We believe that music is more than just sound—it is a geometric
              experience. Rhyffy uses proprietary neural analysis to "see" the
              music, translating every transient and overtone into interactive
              kinetics.
            </p>
            <p className='text-white/50 text-lg leading-relaxed font-light'>
              What started as a small experimental lab project has evolved into
              a global ecosystem for rhythmists, performers, and audio
              engineers.
            </p>
          </motion.div>
        </div>

        {/* Values */}
        <div className='grid grid-cols-1 md:grid-cols-3 gap-8'>
          {values.map(v => (
            <motion.div
              key={v.title}
              initial={{ y: 30, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              className='p-8 rounded-[2.5rem] bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] transition-all group'
            >
              <div className='p-3 w-fit rounded-2xl bg-primary/10 text-primary mb-6 group-hover:scale-110 transition-transform'>
                <v.icon size={24} />
              </div>
              <h3 className='text-xl font-bold mb-4 tracking-tight uppercase'>
                {v.title}
              </h3>
              <p className='text-white/40 text-sm leading-relaxed'>
                {v.content}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Team CTA */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          className='p-16 rounded-[4rem] bg-gradient-to-br from-primary/10 via-transparent to-white/[0.02] border border-white/5 text-center space-y-8'
        >
          <Heart className='mx-auto text-primary' size={40} />
          <h2 className='text-4xl font-black tracking-tighter'>
            JOIN THE RESONANCE
          </h2>
          <p className='text-white/30 text-lg max-w-xl mx-auto'>
            Whether you are a casual listener or a professional mapper, there is
            a pulse waiting for you.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
