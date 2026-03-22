'use client';

import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import {
  Clock,
  Cookie,
  Eye,
  Fingerprint,
  Lock,
  Music,
  Server,
  Shield,
  User,
  Zap,
} from 'lucide-react';

export default function PrivacyPage() {
  const { t } = useIntl();

  const sections = [
    {
      title: t('sections.0.title', 'privacy'),
      icon: Music,
      content: t('sections.0.content', 'privacy'),
    },
    {
      title: t('sections.1.title', 'privacy'),
      icon: Lock,
      content: t('sections.1.content', 'privacy'),
    },
    {
      title: t('sections.2.title', 'privacy'),
      icon: Eye,
      content: t('sections.2.content', 'privacy'),
    },
    {
      title: t('sections.3.title', 'privacy'),
      icon: Server,
      content: t('sections.3.content', 'privacy'),
    },
    {
      title: t('sections.4.title', 'privacy'),
      icon: User,
      content: t('sections.4.content', 'privacy'),
    },
    {
      title: t('sections.5.title', 'privacy'),
      icon: Clock,
      content: t('sections.5.content', 'privacy'),
    },
    {
      title: t('sections.6.title', 'privacy'),
      icon: Zap,
      content: t('sections.6.content', 'privacy'),
    },
  ];

  return (
    <div className='min-h-screen bg-slate-950 text-white selection:bg-primary/30 pt-24 pb-32 px-6'>
      <div className='max-w-4xl mx-auto space-y-24'>
        {/* Header */}
        <div className='text-center space-y-6'>
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className='inline-flex p-4 rounded-3xl bg-primary/10 border border-primary/20 text-primary mb-4'
          >
            <Shield size={48} />
          </motion.div>
          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className='text-5xl md:text-7xl font-black tracking-tight uppercase'
          >
            {t('title', 'privacy')}{' '}
            <span className='text-primary italic'>
              {t('highlight', 'privacy')}
            </span>
          </motion.h1>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className='text-white/40 text-xl font-medium tracking-tight max-w-2xl mx-auto'
          >
            {t('description', 'privacy')}
          </motion.p>
        </div>

        {/* Sections */}
        <div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
          {sections.map((section, i) => (
            <motion.div
              key={section.title}
              initial={{ y: 30, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className='p-8 rounded-[2.5rem] bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] transition-all duration-500 group'
            >
              <div className='p-3 w-fit rounded-2xl bg-white/[0.03] border border-white/5 text-primary group-hover:scale-110 transition-transform mb-6'>
                <section.icon size={24} />
              </div>
              <h3 className='text-xl font-bold mb-4 tracking-tight'>
                {section.title}
              </h3>
              <p className='text-white/40 leading-relaxed text-sm'>
                {section.content}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Cookie Policy Section */}
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          className='p-10 rounded-[2.5rem] bg-gradient-to-r from-primary/5 to-accent/5 border border-white/10'
        >
          <div className='flex items-start gap-4'>
            <Cookie className='text-primary mt-1 flex-shrink-0' size={24} />
            <div>
              <h3 className='text-xl font-bold mb-3 tracking-tight'>
                {t('cookiePolicy.title', 'privacy')}
              </h3>
              <p className='text-white/40 leading-relaxed text-sm mb-4'>
                {t('cookiePolicy.content', 'privacy')}
              </p>
              <ul className='text-white/40 leading-relaxed text-sm space-y-2'>
                <li className='flex items-start gap-2'>
                  <span className='text-primary'>•</span>{' '}
                  {t('cookiePolicy.essential', 'privacy')}
                </li>
                <li className='flex items-start gap-2'>
                  <span className='text-primary'>•</span>{' '}
                  {t('cookiePolicy.performance', 'privacy')}
                </li>
                <li className='flex items-start gap-2'>
                  <span className='text-primary'>•</span>{' '}
                  {t('cookiePolicy.functionality', 'privacy')}
                </li>
                <li className='flex items-start gap-2'>
                  <span className='text-primary'>•</span>{' '}
                  {t('cookiePolicy.targeting', 'privacy')}
                </li>
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Footer Note */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className='p-12 rounded-[3.5rem] bg-gradient-to-br from-primary/5 to-transparent border border-white/5 text-center'
        >
          <Fingerprint className='mx-auto text-primary/30 mb-6' size={40} />
          <p className='text-white/30 text-sm italic'>
            &quot;{t('footer.quote', 'privacy')}&quot; —{' '}
            {t('footer.author', 'privacy')}
          </p>
          <p className='text-white/20 text-xs mt-4'>
            {t('footer.lastUpdated', 'privacy')} |{' '}
            {t('footer.contact', 'privacy')}
          </p>
        </motion.div>
      </div>
    </div>
  );
}
