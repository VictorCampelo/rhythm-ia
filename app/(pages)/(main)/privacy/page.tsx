'use client';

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
  const sections = [
    {
      title: 'Neural Audio Processing',
      icon: Music,
      content:
        'Rhyffy uses advanced AI to analyze the frequencies, transients, and emotional metadata of your audio. We do not store raw audio files longer than necessary for the session analysis unless explicitly saved by you in the Studio. Audio processing occurs in real-time using our proprietary algorithms that extract rhythmic patterns without retaining copies of your original tracks.',
    },
    {
      title: 'Data Collection & Encryption',
      icon: Lock,
      content:
        'Your performance data (accuracy, timing, mastery) is encrypted and synced across your devices. We use industry-standard SSL encryption (AES-256) and modern OAuth 2.0 protocols to ensure your rhythmic identity remains secure. All data transmission occurs over HTTPS, and sensitive information is stored using salted hashing techniques.',
    },
    {
      title: 'Behavioral Metadata',
      icon: Eye,
      content:
        'We analyze your playstyles to improve the AI generation of note patterns. This data is anonymized and used exclusively to refine the "Kinetic Feedback System" for all users. Behavioral data includes timing accuracy, speed progression, difficulty preferences, and interaction patterns with the interface.',
    },
    {
      title: 'Cloud Infrastructure',
      icon: Server,
      content:
        'Our servers are globally distributed to ensure the lowest possible latency. Data is stored in secure data centers with strictly controlled physical and digital access. We partner with leading cloud providers that comply with SOC 2 Type II, ISO 27001, and GDPR standards.',
    },
    {
      title: 'Personal Information',
      icon: User,
      content:
        'We collect minimal personal information necessary for account creation and authentication. This includes email address, username, and profile picture. We never sell or rent your personal information to third parties. Personal data is processed solely for providing and improving our services.',
    },
    {
      title: 'Data Retention',
      icon: Clock,
      content:
        'Audio files are automatically deleted from our servers within 24 hours of processing unless explicitly saved by you in your Studio account. Performance data is retained for 2 years to maintain your progress history. You may request deletion of your account and all associated data at any time through your profile settings.',
    },
    {
      title: 'Third-Party Services',
      icon: Zap,
      content:
        'We integrate with trusted third-party services for authentication (Google, Apple, Discord), analytics (Google Analytics), and payment processing (Stripe). These services have their own privacy policies, and we encourage you to review them. We only share data with third parties as necessary to provide our services.',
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
            className='text-5xl md:text-7xl font-black tracking-tight'
          >
            PRIVACY <span className='text-primary italic'>PROTOCOL</span>
          </motion.h1>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className='text-white/40 text-xl font-medium tracking-tight max-w-2xl mx-auto'
          >
            Transparency is the foundation of our frequency. Here is how Rhyffy
            handles your digital and audio presence.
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
                Cookie Policy
              </h3>
              <p className='text-white/40 leading-relaxed text-sm mb-4'>
                Rhyffy uses cookies and similar tracking technologies to enhance
                your experience and analyze our services. We use both session
                cookies (temporary) and persistent cookies (longer-term) for
                authentication, preference storage, and analytics purposes.
              </p>
              <ul className='text-white/40 leading-relaxed text-sm space-y-2'>
                <li className='flex items-start gap-2'>
                  <span className='text-primary'>•</span> Essential cookies:
                  Required for core functionality
                </li>
                <li className='flex items-start gap-2'>
                  <span className='text-primary'>•</span> Performance cookies:
                  Help us understand how users interact with our service
                </li>
                <li className='flex items-start gap-2'>
                  <span className='text-primary'>•</span> Functionality cookies:
                  Remember your preferences and settings
                </li>
                <li className='flex items-start gap-2'>
                  <span className='text-primary'>•</span> Targeting cookies:
                  Used to deliver relevant content and advertising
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
            "Your rhythm is yours. We just provide the canvas." — Rhyffy Team
          </p>
          <p className='text-white/20 text-xs mt-4'>
            Last updated: February 5, 2026 | Contact: privacy@rhyffy.com
          </p>
        </motion.div>
      </div>
    </div>
  );
}
