'use client';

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
  const points = [
    {
      title: 'Efficacy of Play',
      icon: CheckCircle2,
      content:
        'By using Rhyffy, you agree that your performance scores are final and governed by the "Mastery Validation Engine". Any attempt to manipulate audio streams or note data will result in a permanent leaderboard ban. Scores are calculated based on timing accuracy, rhythm consistency, and pattern completion.',
    },
    {
      title: 'User-Generated Frequencies',
      icon: FileText,
      content:
        'Uploading music to the Rhyffy Studio requires you to own the appropriate rights or have explicit permission from the copyright holder. Rhyffy is an analysis tool; we do not distribute your files, but we are not responsible for copyright infringements if shared externally. You acknowledge that you will not upload copyrighted material without permission.',
    },
    {
      title: 'Subscription Terms',
      icon: Scale,
      content:
        "Premium features (Studio Pro, Cloud Sync, Advanced Analytics) are provided as-is. Subscriptions can be managed via the Store. We offer a 14-day satisfaction guarantee on all first-time premium upgrades. Refunds are processed according to the payment processor's policies.",
    },
    {
      title: 'AI Responsibility',
      icon: AlertCircle,
      content:
        'Rhyffy AI generates note patterns algorithmically. While we strive for absolute sync, mathematical variance might occur. You agree to use the generated patterns as rhythmic translations, not as direct sheet music. The AI-generated content is provided for entertainment and educational purposes only.',
    },
    {
      title: 'User Conduct',
      icon: Users,
      content:
        "You agree to use Rhyffy in a lawful manner and not to interfere with other users' experience. Prohibited activities include but are not limited to: cheating, harassment, uploading malicious content, or disrupting server operations. Violation of these terms may result in account suspension or termination.",
    },
    {
      title: 'Data Protection',
      icon: Shield,
      content:
        'While we implement industry-standard security measures, you acknowledge that no method of electronic transmission or storage is 100% secure. We will not be liable for unauthorized access to your data due to circumstances beyond our control. You are responsible for maintaining the confidentiality of your account credentials.',
    },
    {
      title: 'Service Modifications',
      icon: Clock,
      content:
        'Rhyffy reserves the right to modify, suspend, or discontinue any aspect of the service at any time without notice. We are not liable for any loss of data or interruption of service during scheduled maintenance or unscheduled outages. We will make reasonable efforts to minimize disruption to users.',
    },
    {
      title: 'Limitation of Liability',
      icon: Zap,
      content:
        'Rhyffy shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of our services. Our total liability shall not exceed the amount paid by you for the service in the 12 months preceding the claim. Some jurisdictions do not allow the exclusion of certain warranties or limitations of liability.',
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
              className='text-6xl font-black tracking-tighter'
            >
              LEGAL{' '}
              <span className='text-accent underline decoration-white/10'>
                CHARTER
              </span>
            </motion.h1>
            <motion.p
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className='text-white/40 text-xl font-medium tracking-tight'
            >
              The governing principles of the Rhyffy kinetic ecosystem.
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
                Intellectual Property Rights
              </h3>
              <p className='text-white/40 leading-relaxed text-lg font-light mb-4'>
                All content, features, and functionality of Rhyffy (including
                but not limited to software, text, graphics, logos, and audio)
                are the exclusive property of Rhyffy and its licensors. The
                Rhyffy name, logo, and all related trademarks are registered
                trademarks of Rhyffy.
              </p>
              <p className='text-white/40 leading-relaxed text-lg font-light mb-4'>
                You may not reproduce, distribute, modify, create derivative
                works of, publicly display, publicly perform, republish,
                download, or store any of our content without express written
                permission, except as permitted by applicable law or as
                authorized by these terms.
              </p>
              <p className='text-white/40 leading-relaxed text-lg font-light'>
                The AI-generated note patterns and rhythmic analyses are
                licensed to you for personal, non-commercial use only.
                Commercial licensing is available through our enterprise
                solutions.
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
                Dispute Resolution
              </h3>
              <p className='text-white/40 leading-relaxed text-lg font-light'>
                Any disputes arising from your use of Rhyffy will be resolved
                through binding arbitration in accordance with the rules of the
                American Arbitration Association. You waive your right to
                participate in class action lawsuits against Rhyffy. These terms
                shall be governed by the laws of the State of California,
                without regard to conflict of law principles.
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
            Protocol Version 2.0.6-B / Verified Cryptographically
          </p>
          <p className='text-white/20 text-xs mt-4'>
            Last updated: February 5, 2026 | Contact: legal@rhyffy.com
          </p>
        </motion.div>
      </div>
    </div>
  );
}
