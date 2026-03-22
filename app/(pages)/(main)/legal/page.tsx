'use client';

import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  Gavel,
  Scale,
  Shield,
  Users,
  Zap,
} from 'lucide-react';

export default function LegalPage() {
  const { t } = useIntl();

  const points = [
    {
      title: t('sections.efficacy.title', 'legal'),
      icon: CheckCircle2,
      content: t('sections.efficacy.content', 'legal'),
    },
    {
      title: t('sections.ugc.title', 'legal'),
      icon: FileText,
      content: t('sections.ugc.content', 'legal'),
    },
    {
      title: t('sections.subscription.title', 'legal'),
      icon: Scale,
      content: t('sections.subscription.content', 'legal'),
    },
    {
      title: t('sections.ai.title', 'legal'),
      icon: AlertCircle,
      content: t('sections.ai.content', 'legal'),
    },
    {
      title: t('sections.conduct.title', 'legal'),
      icon: Users,
      content: t('sections.conduct.content', 'legal'),
    },
    {
      title: t('sections.data.title', 'legal'),
      icon: Shield,
      content: t('sections.data.content', 'legal'),
    },
    {
      title: t('sections.service.title', 'legal'),
      icon: Clock,
      content: t('sections.service.content', 'legal'),
    },
    {
      title: t('sections.liability.title', 'legal'),
      icon: Zap,
      content: t('sections.liability.content', 'legal'),
    },
  ];

  return (
    <div className='min-h-screen bg-slate-950 text-white selection:bg-primary/30 pt-24 pb-32 px-6'>
      <div className='max-w-5xl mx-auto'>
        {/* Header */}
        <div className='flex flex-col md:flex-row items-center gap-12 mb-32 border-b border-white/5 pb-20'>
          <motion.div
            initial={{ rotate: -20, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            className='p-8 rounded-[3rem] bg-accent/10 border border-accent/20 text-accent'
          >
            <Gavel size={64} />
          </motion.div>
          <div className='space-y-4 text-center md:text-left'>
            <motion.h1
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className='text-6xl font-black tracking-tighter uppercase'
            >
              {t('title', 'legal')}
            </motion.h1>
            <motion.p
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className='text-white/40 text-xl font-medium tracking-tight'
            >
              {t('subtitle', 'legal')}
            </motion.p>
          </div>
        </div>

        {/* Content Grid */}
        <div className='grid grid-cols-1 md:grid-cols-2 gap-12'>
          {points.map((point, i) => (
            <motion.div
              key={point.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className='space-y-6'
            >
              <div className='flex items-center gap-4'>
                <div className='p-3 rounded-xl bg-white/[0.03] border border-white/5 text-accent'>
                  <point.icon size={20} />
                </div>
                <h2 className='text-2xl font-black tracking-tight uppercase italic'>
                  {point.title}
                </h2>
              </div>
              <p className='text-white/40 leading-relaxed text-lg font-light'>
                {point.content}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Intellectual Property Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className='mt-20 p-10 rounded-[2.5rem] bg-gradient-to-r from-accent/5 to-primary/5 border border-white/10'
        >
          <div className='flex items-start gap-4'>
            <FileText className='text-accent mt-1 flex-shrink-0' size={24} />
            <div>
              <h3 className='text-2xl font-black tracking-tight uppercase italic mb-4'>
                {t('sections.ip.title', 'legal')}
              </h3>
              <p className='text-white/40 leading-relaxed text-lg font-light mb-4'>
                {t('sections.ip.p1', 'legal')}
              </p>
              <p className='text-white/40 leading-relaxed text-lg font-light mb-4'>
                {t('sections.ip.p2', 'legal')}
              </p>
              <p className='text-white/40 leading-relaxed text-lg font-light'>
                {t('sections.ip.p3', 'legal')}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Dispute Resolution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className='mt-12 p-10 rounded-[2.5rem] bg-gradient-to-r from-primary/5 to-accent/5 border border-white/10'
        >
          <div className='flex items-start gap-4'>
            <Scale className='text-primary mt-1 flex-shrink-0' size={24} />
            <div>
              <h3 className='text-2xl font-black tracking-tight uppercase italic mb-4'>
                {t('sections.dispute.title', 'legal')}
              </h3>
              <p className='text-white/40 leading-relaxed text-lg font-light'>
                {t('sections.dispute.content', 'legal')}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Closing */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className='mt-40 text-center p-12 border-t border-white/5'
        >
          <p className='text-[10px] font-black tracking-[0.5em] text-white/10 uppercase'>
            {t('sections.footer.version', 'legal', { version: '2.0.6-B' })}
          </p>
          <p className='text-white/20 text-xs mt-4'>
            {t('sections.footer.lastUpdated', 'legal', {
              date: 'February 5, 2026',
              email: 'legal@rhyffy.com',
            })}
          </p>
        </motion.div>
      </div>
    </div>
  );
}
