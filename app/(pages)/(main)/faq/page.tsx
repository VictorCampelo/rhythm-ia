'use client';

import { useIntl } from '@/providers/IntlProvider';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  HelpCircle,
  Music,
  Shield,
  Sparkles,
  Target,
  Users,
  Zap,
} from 'lucide-react';
import { useState } from 'react';

export default function FAQPage() {
  const { t } = useIntl();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      question: t('faqs.0.question', 'faq'),
      answer: t('faqs.0.answer', 'faq'),
      icon: Music,
      color: 'text-blue-400',
      bg: 'bg-blue-400/10',
    },
    {
      question: t('faqs.1.question', 'faq'),
      answer: t('faqs.1.answer', 'faq'),
      icon: Zap,
      color: 'text-yellow-400',
      bg: 'bg-yellow-400/10',
    },
    {
      question: t('faqs.2.question', 'faq'),
      answer: t('faqs.2.answer', 'faq'),
      icon: Target,
      color: 'text-primary',
      bg: 'bg-primary/10',
    },
    {
      question: t('faqs.3.question', 'faq'),
      answer: t('faqs.3.answer', 'faq'),
      icon: Users,
      color: 'text-green-400',
      bg: 'bg-green-400/10',
    },
    {
      question: t('faqs.4.question', 'faq'),
      answer: t('faqs.4.answer', 'faq'),
      icon: Shield,
      color: 'text-purple-400',
      bg: 'bg-purple-400/10',
    },
  ];

  return (
    <div className='min-h-screen bg-slate-950 text-white selection:bg-primary/30 pt-32 pb-40 px-6 relative overflow-hidden'>
      {/* Dynamic Background Elements */}
      <div className='absolute inset-0 pointer-events-none'>
        <div className='absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 blur-[120px] rounded-full animate-pulse' />
        <div
          className='absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/20 blur-[120px] rounded-full animate-pulse'
          style={{ animationDelay: '2s' }}
        />
        <div className='absolute top-[20%] right-[10%] w-px h-[60%] bg-gradient-to-b from-transparent via-white/10 to-transparent' />
        <div className='absolute top-[20%] left-[10%] w-px h-[60%] bg-gradient-to-b from-transparent via-white/10 to-transparent' />
      </div>

      <div className='max-w-4xl mx-auto space-y-32 relative z-10'>
        {/* Header */}
        <div className='text-center space-y-8'>
          <motion.div
            initial={{ scale: 0.8, opacity: 0, rotate: -10 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            className='inline-flex p-5 rounded-[2rem] bg-white/[0.03] border border-white/10 text-primary mb-4 shadow-2xl backdrop-blur-xl'
          >
            <HelpCircle size={56} className='animate-float' />
          </motion.div>

          <div className='space-y-4'>
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className='inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-[10px] font-black tracking-[0.4em] text-primary uppercase'
            >
              <Sparkles size={12} />
              {t('title', 'faq')}
            </motion.div>

            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className='text-6xl md:text-8xl font-black tracking-tighter leading-none uppercase'
            >
              {t('titlePart1', 'faq')} <br />
              <span className='bg-gradient-to-r from-primary via-white to-accent bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient-x italic'>
                {t('titlePart2', 'faq')}
              </span>
            </motion.h1>

            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className='text-white/40 text-xl font-medium tracking-tight max-w-2xl mx-auto leading-relaxed'
            >
              {t('subtitle', 'faq')}
            </motion.p>
          </div>
        </div>

        {/* FAQ List */}
        <div className='space-y-6'>
          {faqs.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className='relative'
            >
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className={`w-full text-left p-8 rounded-[2.5rem] border transition-all duration-700 flex items-center justify-between gap-6 relative overflow-hidden group ${
                  openIndex === i
                    ? 'bg-white/[0.05] border-white/20 shadow-2xl scale-[1.02]'
                    : 'bg-white/[0.02] border-white/5 hover:bg-white/[0.04] hover:border-white/10'
                }`}
              >
                <div className='flex items-center gap-8 relative z-10'>
                  <div
                    className={`p-4 rounded-2xl transition-all duration-500 shadow-lg ${
                      openIndex === i
                        ? `${faq.bg} ${faq.color} scale-110 rotate-3`
                        : 'bg-white/[0.03] text-white/20 group-hover:text-white/40 group-hover:scale-105'
                    }`}
                  >
                    <faq.icon size={28} />
                  </div>
                  <h3
                    className={`text-xl md:text-2xl font-black tracking-tight transition-colors duration-500 ${
                      openIndex === i
                        ? 'text-white'
                        : 'text-white/40 group-hover:text-white/70'
                    }`}
                  >
                    {faq.question}
                  </h3>
                </div>

                <div
                  className={`p-2 rounded-full transition-all duration-500 ${
                    openIndex === i
                      ? 'bg-primary text-white rotate-180'
                      : 'bg-white/5 text-white/20 group-hover:bg-white/10'
                  }`}
                >
                  <ChevronDown size={20} />
                </div>

                {/* Decorative background glow */}
                <div
                  className={`absolute -right-20 -top-20 w-64 h-64 blur-[100px] rounded-full transition-opacity duration-1000 ${
                    openIndex === i ? 'opacity-20 ' + faq.bg : 'opacity-0'
                  }`}
                />
              </button>

              <AnimatePresence>
                {openIndex === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0, y: -10 }}
                    animate={{ height: 'auto', opacity: 1, y: 0 }}
                    exit={{ height: 0, opacity: 0, y: -10 }}
                    transition={{
                      duration: 0.5,
                      ease: [0.04, 0.62, 0.23, 0.98],
                    }}
                    className='overflow-hidden'
                  >
                    <div className='p-10 pt-4 text-white/50 text-xl font-light leading-relaxed pl-28 border-x border-b border-white/5 rounded-b-[2.5rem] bg-white/[0.01]'>
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        {/* Support CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className='relative p-20 rounded-[4rem] bg-gradient-to-br from-white/[0.03] via-transparent to-white/[0.01] border border-white/5 text-center mt-48 overflow-hidden group'
        >
          <div className='absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-1000' />

          <div className='relative z-10 space-y-10'>
            <p className='text-white/40 text-2xl font-medium tracking-tight italic'>
              {t('support.text', 'faq')}
            </p>
            <a
              href='mailto:support@rhyffy.com'
              className='inline-flex items-center gap-4 px-12 py-5 rounded-2xl bg-white text-black font-black hover:bg-primary hover:text-white transition-all duration-500 uppercase tracking-[0.2em] text-sm shadow-2xl hover:scale-105 active:scale-95'
            >
              <HelpCircle size={18} />
              {t('support.button', 'faq')}
            </a>
          </div>

          {/* Decorative floating dots */}
          <div className='absolute top-10 right-10 flex gap-1'>
            {[1, 2, 3].map(d => (
              <div
                key={d}
                className='w-1.5 h-1.5 rounded-full bg-primary/20 animate-pulse'
                style={{ animationDelay: `${d * 0.2}s` }}
              />
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
