'use client';

import { AccessGate } from '@/components/premium/AccessGate';
import { useAchievements } from '@/hooks/use-achievements';
import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import { FloatingElements } from '../experimental/components/FloatingElements';
import { ExperimentalProfileInfo } from '../profile-experimental/components/ExperimentalProfileInfo';
import { ExperimentalUserStats } from '../profile-experimental/components/ExperimentalUserStats';
import { ExperimentalSubscriptionCard } from '../profile-experimental/components/ExperimentalSubscriptionCard';
import { ExperimentalAchievementsSection } from '../profile-experimental/components/ExperimentalAchievementsSection';
import { ExperimentalGameHistory } from '../profile-experimental/components/ExperimentalGameHistory';
import { ExperimentalHeaderIcons } from '@/components/layout/ExperimentalHeaderIcons';
import { Home, Music, Users, UploadCloud, FileMusic, ChevronLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

export default function ProfilePage() {
  const { t } = useIntl();
  const router = useRouter();
  const { achievements, userAchievements, loading } = useAchievements();
  const [volume, setVolume] = useState(1);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768 || 'ontouchstart' in window);
    };
    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  const menuItems = [
    {
      id: 'library',
      label: t('tabs.library.label', 'songs'),
      icon: Music,
      href: '/experimental',
      disabled: false,
    },
    {
      id: 'community',
      label: t('tabs.community.label', 'songs'),
      icon: Users,
      href: '/community-experimental',
      disabled: false,
    },
    {
      id: 'uploads',
      label: t('tabs.uploads.label', 'songs'),
      icon: UploadCloud,
      href: '/upload-experimental',
      disabled: false,
    },
    {
      id: 'collection',
      label: t('tabs.collection.label', 'songs'),
      icon: FileMusic,
      href: '/collection-experimental',
      disabled: false,
    },
  ];

  const unlockedCount = userAchievements.length;
  const totalCount = achievements.length;
  const trophyAchievements = achievements.filter(
    (a) => a.rarity === 'epic' || a.rarity === 'legendary'
  );
  const unlockedTrophiesCount = trophyAchievements.filter((a) =>
    userAchievements.some((ua) => ua.achievementId === a.id)
  ).length;

  return (
    <AccessGate feature='USER_PROFILE'>
      <div className='relative h-screen w-screen overflow-hidden bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900'>
        {/* Floating Elements Background */}
        <FloatingElements />

        {/* Main Layout - Two Column Responsive */}
        <div className='flex flex-col md:flex-row w-full h-screen relative p-2 sm:p-3 md:p-4 gap-2 sm:gap-3 md:gap-4 overflow-hidden'>
          {/* Left Panel - Profile Info and Subscription (38% on desktop) */}
          <div className='w-full md:w-[38%] lg:w-[35%] flex-shrink-0 flex flex-col relative z-10 bg-slate-900/30 backdrop-blur-sm md:border-r border-slate-700/30 rounded-xl shadow-xl overflow-hidden h-full'>
            {/* Top Navigation Bar */}
            <div className='flex-shrink-0 relative'>
              <div className='absolute inset-0 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-indigo-500/10' />
              <div className='relative flex items-center justify-between gap-1.5 sm:gap-2 p-2 border-b border-slate-700/30'>
                <div className='flex items-center gap-1.5 sm:gap-2'>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => router.back()}
                    className='w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center bg-indigo-400/90 hover:bg-indigo-400 rounded-lg shadow-lg shadow-indigo-500/50 text-slate-900 transition-all'
                  >
                    <ChevronLeft className='w-4 h-4 sm:w-4 sm:h-4 font-bold' />
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => router.push('/new-home')}
                    className='w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center bg-purple-500/30 hover:bg-purple-500/40 rounded-lg text-purple-300 transition-all border border-purple-400/30'
                  >
                    <Home className='w-3.5 h-3.5 sm:w-3.5 sm:h-3.5' />
                  </motion.button>
                </div>

                {/* Header Icons - Minimal mode: only points, login, and language */}
                <ExperimentalHeaderIcons
                  menuItems={menuItems}
                  volume={volume}
                  onVolumeChange={setVolume}
                  inline={true}
                  minimal={true}
                />
              </div>
            </div>

            {/* Scrollable Content */}
            <div className='flex-1 overflow-y-auto min-h-0 p-3 space-y-3'>
              <ExperimentalProfileInfo />
              <ExperimentalSubscriptionCard />
            </div>
          </div>

          {/* Right Panel - Stats and History (62% on desktop) */}
          <div className='flex-1 w-full md:w-auto flex flex-col relative z-10 rounded-xl overflow-hidden min-h-0'>
            {/* Scrollable Content */}
            <div className='flex-1 overflow-y-auto min-h-0 p-2'>
              <div className='space-y-2'>
                {/* Stats and History Row - Equal Height Cards */}
                <div className='grid grid-cols-1 lg:grid-cols-2 gap-2 items-stretch'>
                  {/* Stats Column */}
                  <div>
                    <ExperimentalUserStats />
                  </div>

                  {/* Game History Column */}
                  <div>
                    <ExperimentalGameHistory />
                  </div>
                </div>

                {/* Achievements Section - Full Width Below */}
                <div>
                  <ExperimentalAchievementsSection
                    unlockedCount={unlockedCount}
                    totalCount={totalCount}
                    unlockedTrophiesCount={unlockedTrophiesCount}
                    loading={loading}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AccessGate>
  );
}
