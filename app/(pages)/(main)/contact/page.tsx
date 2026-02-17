'use client';

import { Button } from '@/components/ui/button';
import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import { Github, Mail, MessageSquare, Send, Twitter } from 'lucide-react';

export default function ContactPage() {
  const { t } = useIntl();

  return (
    <div className='min-h-screen bg-slate-950 text-white selection:bg-primary/30 pt-24 pb-32 px-6'>
      <div className='max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20 items-start'>
        {/* Contact Info */}
        <div className='space-y-12'>
          <div className='space-y-6'>
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className='inline-flex p-3 rounded-2xl bg-white/5 border border-white/10 text-primary'
            >
              <Mail size={32} />
            </motion.div>
            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className='text-6xl md:text-8xl font-black tracking-tighter uppercase'
            >
              {t('titlePart1', 'contact')} <br />
              <span className='text-primary italic'>
                {t('titlePart2', 'contact')}
              </span>
            </motion.h1>
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className='text-white/40 text-xl font-medium tracking-tight max-w-md'
            >
              {t('subtitle', 'contact')}
            </motion.p>
          </div>

          <div className='space-y-8'>
            <div className='flex items-center gap-6 group'>
              <div className='p-4 rounded-2xl bg-white/[0.03] border border-white/5 group-hover:bg-primary group-hover:text-white transition-all cursor-pointer'>
                <Twitter size={24} />
              </div>
              <div className='p-4 rounded-2xl bg-white/[0.03] border border-white/5 group-hover:bg-primary group-hover:text-white transition-all cursor-pointer'>
                <Github size={24} />
              </div>
              <div className='p-4 rounded-2xl bg-white/[0.03] border border-white/5 group-hover:bg-primary group-hover:text-white transition-all cursor-pointer'>
                <MessageSquare size={24} />
              </div>
            </div>

            <div className='p-8 rounded-[2.5rem] bg-white/[0.01] border border-white/5 space-y-4'>
              <h4 className='text-[10px] font-black uppercase tracking-[0.4em] text-white/20'>
                {t('protocol', 'contact')}
              </h4>
              <div className='text-xl font-black text-white hover:text-primary transition-colors cursor-pointer'>
                resonance@rhyffy.com
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className='p-10 md:p-12 rounded-[3.5rem] bg-white/[0.02] border border-white/10 backdrop-blur-3xl space-y-8'
        >
          <div className='space-y-6'>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
              <div className='space-y-4'>
                <label
                  htmlFor='identity-input'
                  className='text-[10px] font-black uppercase tracking-widest text-white/30 ml-2 cursor-pointer'
                >
                  {t('identityLabel', 'contact')}
                </label>
                <input
                  id='identity-input'
                  type='text'
                  placeholder={t('identityPlaceholder', 'contact')}
                  className='w-full h-14 bg-white/[0.03] border border-white/10 rounded-2xl px-6 text-sm font-bold focus:border-primary outline-none transition-all'
                />
              </div>
              <div className='space-y-4'>
                <label
                  htmlFor='email-input'
                  className='text-[10px] font-black uppercase tracking-widest text-white/30 ml-2 cursor-pointer'
                >
                  {t('emailLabel', 'contact')}
                </label>
                <input
                  id='email-input'
                  type='email'
                  placeholder={t('emailPlaceholder', 'contact')}
                  className='w-full h-14 bg-white/[0.03] border border-white/10 rounded-2xl px-6 text-sm font-bold focus:border-primary outline-none transition-all'
                />
              </div>
            </div>

            <div className='space-y-4'>
              <label
                htmlFor='signal-input'
                className='text-[10px] font-black uppercase tracking-widest text-white/30 ml-2 cursor-pointer'
              >
                {t('messageLabel', 'contact')}
              </label>
              <textarea
                id='signal-input'
                rows={6}
                placeholder={t('messagePlaceholder', 'contact')}
                className='w-full bg-white/[0.03] border border-white/10 rounded-[2rem] p-6 text-sm font-bold focus:border-primary outline-none transition-all resize-none'
              />
            </div>

            <Button className='w-full h-16 rounded-3xl bg-primary text-white hover:bg-primary/90 font-black text-lg transition-all group'>
              {t('submitButton', 'contact')}
              <Send
                size={20}
                className='ml-3 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform'
              />
            </Button>
          </div>

          <p className='text-center text-[9px] font-bold text-white/10 uppercase tracking-[0.2em]'>
            {t('footerNote', 'contact')}
          </p>
        </motion.div>
      </div>
    </div>
  );
}
