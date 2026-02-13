'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

import { AccessGate } from '@/components/premium/AccessGate';
import { useAchievements } from '@/hooks/use-achievements';
import { useIntl } from '@/providers/IntlProvider';
import {
  Flame,
  Heart,
  History as HistoryIcon,
  Info,
  Mail,
  Shield,
  Star,
  Trophy,
  Zap,
} from 'lucide-react';
import { ProfileInfo } from './components/ProfileInfo';
import { RecentActivity } from './components/RecentActivity';
import { SubscriptionProfileCard } from './components/SubscriptionProfileCard';
import { UserStats } from './components/UserStats';

export default function ProfilePage() {
  const { t } = useIntl();
  const { achievements, userAchievements, loading } = useAchievements();

  const unlockedCount = userAchievements.length;
  const totalCount = achievements.length;
  const trophyAchievements = achievements.filter(
    a => a.rarity === 'epic' || a.rarity === 'legendary'
  );
  const unlockedTrophiesCount = trophyAchievements.filter(a =>
    userAchievements.some(ua => ua.achievementId === a.id)
  ).length;

  return (
    <AccessGate feature='USER_PROFILE' className='min-h-screen p-0'>
      <div className='relative min-h-screen w-full bg-slate-950'>
        {/* Background Effects */}
        <div className='absolute inset-0 opacity-70 bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.25),_transparent_45%),_radial-gradient(circle_at_bottom,_rgba(236,72,153,0.18),_transparent_40%)]' />
        <div className='absolute inset-0 pointer-events-none mix-blend-screen opacity-40 bg-[conic-gradient(from_90deg,_rgba(14,165,233,0.15),_rgba(99,102,241,0.05),_rgba(236,72,153,0.12),_rgba(14,165,233,0.15))]' />

        {/* Content */}
        <div className='relative z-10 container mx-auto px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-12'>
          <div className='max-w-7xl mx-auto space-y-6 lg:space-y-8'>
            {/* Profile Overview Cards */}
            <div className='grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6'>
              {/* Profile Info Card */}
              <div className='group relative rounded-2xl border border-indigo-500/30 bg-indigo-950/40 backdrop-blur-md overflow-hidden shadow-[0_20px_60px_rgba(30,64,175,0.25)]'>
                <div className='absolute inset-0 opacity-0 group-hover:opacity-60 transition-opacity duration-500 bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.45),_transparent_60%)] blur-2xl' />
                <div className='relative p-6 space-y-6'>
                  <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-3'>
                      <div className='p-2 rounded-xl bg-indigo-500/20 border border-indigo-400/30'>
                        <Zap className='h-5 w-5 text-indigo-300' />
                      </div>
                      <h3 className='text-lg font-black uppercase tracking-wide text-indigo-100'>
                        {t('profile.title', 'profile')}
                      </h3>
                    </div>
                    <span className='text-xs uppercase tracking-[0.15em] text-indigo-200/70 bg-indigo-500/10 px-2 py-1 rounded-full border border-indigo-400/20'>
                      ID #{userAchievements.length || '000'}
                    </span>
                  </div>
                  <ProfileInfo />
                  <div className='grid grid-cols-3 gap-3 text-center'>
                    <div className='rounded-xl border border-white/10 bg-white/5 p-3'>
                      <p className='text-lg font-black text-indigo-200'>
                        {unlockedCount}
                      </p>
                      <p className='text-[10px] uppercase tracking-wider text-slate-400'>
                        {t('profile.badges', 'profile')}
                      </p>
                    </div>
                    <div className='rounded-xl border border-white/10 bg-white/5 p-3'>
                      <p className='text-lg font-black text-emerald-200'>
                        {totalCount}
                      </p>
                      <p className='text-[10px] uppercase tracking-wider text-slate-400'>
                        {t('profile.total', 'profile')}
                      </p>
                    </div>
                    <div className='rounded-xl border border-white/10 bg-white/5 p-3'>
                      <p className='text-lg font-black text-fuchsia-200'>
                        {unlockedTrophiesCount}
                      </p>
                      <p className='text-[10px] uppercase tracking-wider text-slate-400'>
                        {t('profile.trophies', 'profile')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Stats Card */}
              <div className='group relative rounded-2xl border border-purple-500/25 bg-purple-950/40 backdrop-blur-md overflow-hidden shadow-[0_20px_60px_rgba(109,40,217,0.25)]'>
                <div className='absolute inset-0 opacity-0 group-hover:opacity-50 transition-opacity duration-500 bg-[radial-gradient(circle_at_bottom,_rgba(168,85,247,0.4),_transparent_55%)] blur-2xl' />
                <div className='relative p-6 space-y-6'>
                  <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-3'>
                      <div className='p-2 rounded-xl bg-purple-500/20 border border-purple-400/30'>
                        <Flame className='h-5 w-5 text-purple-300' />
                      </div>
                      <h3 className='text-lg font-black uppercase tracking-wide text-purple-100'>
                        {t('profile.statistics', 'profile')}
                      </h3>
                    </div>
                    <span className='text-xs uppercase tracking-[0.15em] text-purple-200/70 bg-purple-500/10 px-2 py-1 rounded-full border border-purple-400/20'>
                      {t('profile.xpBoost', 'profile')}
                    </span>
                  </div>
                  <UserStats />
                </div>
              </div>

              {/* Subscription Card */}
              <div className='group relative rounded-2xl border border-yellow-500/25 bg-yellow-950/30 backdrop-blur-md overflow-hidden shadow-[0_20px_60px_rgba(217,119,6,0.25)]'>
                <div className='absolute inset-0 opacity-0 group-hover:opacity-60 transition-opacity duration-500 bg-[radial-gradient(circle_at_top,_rgba(234,179,8,0.4),_transparent_55%)] blur-2xl' />
                <div className='relative p-6 space-y-6'>
                  <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-3'>
                      <div className='p-2 rounded-xl bg-amber-500/20 border border-amber-400/30'>
                        <Star className='h-5 w-5 text-amber-300' />
                      </div>
                      <h3 className='text-lg font-black uppercase tracking-wide text-amber-50'>
                        {t('profile.subscription', 'profile')}
                      </h3>
                    </div>
                    <span className='text-xs uppercase tracking-[0.15em] text-amber-200/70 bg-amber-500/10 px-2 py-1 rounded-full border border-amber-400/20'>
                      {t('profile.vip', 'profile')}
                    </span>
                  </div>
                  <SubscriptionProfileCard />
                  <div className='grid grid-cols-2 gap-3'>
                    <div className='rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-center'>
                      <p className='text-lg font-black text-amber-200'>+25%</p>
                      <p className='text-xs uppercase tracking-wider text-amber-200/80'>
                        {t('profile.rewardBoost', 'profile')}
                      </p>
                    </div>
                    <div className='rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-center'>
                      <p className='text-lg font-black text-amber-200'>
                        {t('profile.elite', 'profile')}
                      </p>
                      <p className='text-xs uppercase tracking-wider text-amber-200/80'>
                        {t('profile.access', 'profile')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity & Achievements Row */}
            <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
              {/* Recent Activity Card */}
              <div className='group relative rounded-2xl border border-indigo-500/25 bg-indigo-950/30 backdrop-blur-md overflow-hidden shadow-[0_20px_60px_rgba(30,64,175,0.2)]'>
                <div className='absolute inset-0 opacity-0 group-hover:opacity-40 transition-opacity duration-500 bg-[radial-gradient(circle_at_top_right,_rgba(99,102,241,0.3),_transparent_50%)] blur-2xl' />
                <div className='relative p-6 space-y-6'>
                  <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-3'>
                      <div className='p-2 rounded-xl bg-indigo-500/20 border border-indigo-400/30'>
                        <HistoryIcon size={18} className='text-indigo-300' />
                      </div>
                      <h3 className='text-lg font-black uppercase tracking-wide text-indigo-100'>
                        {t('profile.recentActivity', 'profile')}
                      </h3>
                    </div>
                  </div>
                  <RecentActivity />
                </div>
              </div>

              {/* Achievements Section */}
              <div className='group relative rounded-2xl border border-orange-500/25 bg-orange-950/30 backdrop-blur-md overflow-hidden shadow-[0_20px_60px_rgba(251,146,60,0.2)]'>
                <div className='absolute inset-0 opacity-0 group-hover:opacity-60 transition-opacity duration-500 bg-[radial-gradient(circle_at_center,_rgba(251,191,36,0.35),_transparent_60%)] blur-2xl' />
                <div className='relative p-6'>
                  <div className='flex items-center justify-center gap-3 mb-8'>
                    <div className='p-3 rounded-xl bg-orange-500/20 border border-orange-400/30'>
                      <Trophy className='h-6 w-6 text-orange-300' />
                    </div>
                    <h3 className='text-xl lg:text-2xl font-black uppercase tracking-wide text-orange-50'>
                      {t('profile.achievements', 'profile')}
                    </h3>
                  </div>

                  <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                    <div className='text-center space-y-4'>
                      <div className='rounded-2xl border border-white/10 bg-white/5 p-6'>
                        <p className='text-[10px] font-black uppercase tracking-widest text-orange-200/70 mb-2'>
                          {t('profile.collectionShort', 'profile')}
                        </p>
                        <p className='text-3xl font-black bg-gradient-to-r from-orange-300 via-amber-200 to-yellow-200 bg-clip-text text-transparent'>
                          {loading ? '...' : `${unlockedCount}/${totalCount}`}
                        </p>
                      </div>
                    </div>

                    <div className='text-center space-y-4'>
                      <div className='rounded-2xl border border-white/10 bg-white/5 p-6'>
                        <p className='text-[10px] font-black uppercase tracking-widest text-orange-200/70 mb-2'>
                          {t('profile.trophies', 'profile')}
                        </p>
                        <div className='flex items-center justify-center gap-2'>
                          <Trophy className='h-6 w-6 text-orange-300' />
                          <p className='text-3xl font-black bg-gradient-to-r from-orange-300 via-amber-200 to-yellow-200 bg-clip-text text-transparent'>
                            {loading ? '...' : unlockedTrophiesCount}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className='text-center mt-8 pt-6 border-t border-orange-500/10'>
                    <div className='flex items-center justify-center gap-4 text-[9px] font-black uppercase tracking-[0.2em] text-orange-200/50'>
                      {t('profile.chasingLegend', 'profile')}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* System Nodes Section */}
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
              {[
                {
                  title: 'About Rhyffy',
                  href: '/about',
                  icon: Info,
                  color: 'text-blue-400',
                  bg: 'bg-blue-500/10',
                  desc: 'Our Mission & Vision',
                },
                {
                  title: 'Support Us',
                  href: '/donate',
                  icon: Heart,
                  color: 'text-red-400',
                  bg: 'bg-red-500/10',
                  desc: 'Secure the Frequency',
                },
                {
                  title: 'Contact',
                  href: '/contact',
                  icon: Mail,
                  color: 'text-primary',
                  bg: 'bg-primary/10',
                  desc: 'Feedback & Support',
                },
                {
                  title: 'Privacy/Legal',
                  href: '/privacy',
                  icon: Shield,
                  color: 'text-emerald-400',
                  bg: 'bg-emerald-500/10',
                  desc: 'Protocols & Rights',
                },
              ].map(node => (
                <Link key={node.href} href={node.href}>
                  <motion.div
                    whileHover={{ scale: 1.02, y: -5 }}
                    whileTap={{ scale: 0.98 }}
                    className='p-5 rounded-[2rem] bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] transition-all group overflow-hidden relative'
                  >
                    <div
                      className={`absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity`}
                    >
                      <node.icon size={80} />
                    </div>
                    <div className='flex items-center gap-4 relative z-10'>
                      <div
                        className={`p-2.5 rounded-xl ${node.bg} ${node.color} border border-white/5`}
                      >
                        <node.icon size={18} />
                      </div>
                      <div className='space-y-0.5'>
                        <h4 className='font-black uppercase tracking-widest text-[10px] text-white group-hover:text-primary transition-colors'>
                          {node.title}
                        </h4>
                        <p className='text-[9px] font-bold text-white/20 uppercase tracking-widest'>
                          {node.desc}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AccessGate>
  );
}
