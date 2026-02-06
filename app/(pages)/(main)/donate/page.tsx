'use client';

import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { Coffee, Crown, Heart, Rocket, Sparkles, Zap } from 'lucide-react';

export default function DonatePage() {
  const tiers = [
    {
      name: 'Pulse Supporter',
      amount: '$5',
      icon: Coffee,
      desc: 'Fuel our developers with caffeine and good vibes.',
      color: 'text-blue-400',
      bg: 'bg-blue-500/10',
    },
    {
      name: 'Resonance Patron',
      amount: '$15',
      icon: Zap,
      desc: 'Directly fund neural audio engine research.',
      color: 'text-primary',
      bg: 'bg-primary/10',
      popular: true,
    },
    {
      name: 'System Architect',
      amount: '$50+',
      icon: Crown,
      desc: 'Become a pillar of the Rhyffy foundation.',
      color: 'text-yellow-400',
      bg: 'bg-yellow-500/10',
    },
  ];

  return (
    <div className='min-h-screen bg-slate-950 text-white selection:bg-primary/30 pt-24 pb-32 px-6'>
      <div className='max-w-4xl mx-auto space-y-24'>
        {/* Header */}
        <div className='text-center space-y-8'>
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className='inline-block p-4 rounded-full bg-red-500/10 text-red-400 mb-4'
          >
            <Heart size={48} fill='currentColor' />
          </motion.div>
          <div className='space-y-4'>
            <h1 className='text-5xl md:text-7xl font-black tracking-tighter'>
              SECURE THE <span className='text-primary italic'>FUTURE</span>
            </h1>
            <p className='text-white/40 text-xl font-medium tracking-tight max-w-2xl mx-auto'>
              Rhyffy is an independent project. Your contributions help us
              maintain servers, refine AI models, and keep the frequency pure
              and ad-free.
            </p>
          </div>
        </div>

        {/* Tiers */}
        <div className='grid grid-cols-1 md:grid-cols-3 gap-8'>
          {tiers.map(tier => (
            <motion.div
              key={tier.name}
              whileHover={{ y: -10 }}
              className={`relative p-8 rounded-[2.5rem] bg-white/[0.02] border ${tier.popular ? 'border-primary/50' : 'border-white/5'} overflow-hidden group`}
            >
              {tier.popular && (
                <div className='absolute top-4 right-4 px-3 py-1 bg-primary text-white text-[8px] font-black uppercase tracking-widest rounded-full'>
                  Most Impact
                </div>
              )}
              <div
                className={`p-4 w-fit rounded-2xl ${tier.bg} ${tier.color} mb-8 group-hover:scale-110 transition-transform`}
              >
                <tier.icon size={28} />
              </div>
              <div className='space-y-4'>
                <h3 className='text-2xl font-black tracking-tight'>
                  {tier.name}
                </h3>
                <div className='text-4xl font-black text-white'>
                  {tier.amount}
                </div>
                <p className='text-white/40 text-sm leading-relaxed'>
                  {tier.desc}
                </p>
              </div>
              <Button className='w-full mt-8 rounded-2xl bg-white text-black hover:bg-primary hover:text-white font-black h-12 transition-all'>
                SUPPORT NOW
              </Button>
            </motion.div>
          ))}
        </div>

        {/* Perks section */}
        <div className='p-12 rounded-[3rem] bg-indigo-500/5 border border-indigo-500/10 flex flex-col md:flex-row items-center gap-12'>
          <div className='p-6 rounded-3xl bg-indigo-500/10 text-indigo-400'>
            <Rocket size={40} />
          </div>
          <div className='flex-1 space-y-2 text-center md:text-left'>
            <h4 className='text-xl font-black tracking-tight'>
              HONORARY STATUS
            </h4>
            <p className='text-white/30 text-sm'>
              All supporters receive a unique "Resonant" badge on their profile
              and early access to experimental workstation tools in the
              Terminal.
            </p>
          </div>
          <Sparkles size={24} className='text-indigo-400/20 hidden lg:block' />
        </div>

        {/* Crypto / Other */}
        <div className='text-center space-y-4'>
          <p className='text-[10px] font-black tracking-[0.4em] text-white/20 uppercase'>
            Encrypted / Anonymous / Secure
          </p>
        </div>
      </div>
    </div>
  );
}
