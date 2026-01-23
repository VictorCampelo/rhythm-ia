'use client';

import { AccessGate } from '@/components/premium/AccessGate';
import { useAchievements } from '@/hooks/use-achievements';
import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import { FloatingElements } from '../experimental/components/FloatingElements';
import { ExperimentalProfileInfo } from './components/ExperimentalProfileInfo';
import { ExperimentalUserStats } from './components/ExperimentalUserStats';
import { ExperimentalSubscriptionCard } from './components/ExperimentalSubscriptionCard';
import { ExperimentalAchievementsSection } from './components/ExperimentalAchievementsSection';
import { ExperimentalGameHistory } from './components/ExperimentalGameHistory';
import { ExperimentalHeaderIcons } from '@/components/layout/ExperimentalHeaderIcons';
import { Home, Music, Users, UploadCloud, FileMusic } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

export default function ProfileExperimentalPage() {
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

        {/* Header Icons */}
        <ExperimentalHeaderIcons
          menuItems={menuItems}
          volume={volume}
          onVolumeChange={setVolume}
        />

        {/* Main Content */}
        <div className='relative z-10 h-full w-full overflow-y-auto'>
          <div className='container mx-auto px-4 md:px-6 py-6 md:py-8 max-w-7xl'>
            {/* Page Header */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className='mb-6 md:mb-8'
            >
              <div className='flex items-center justify-between mb-4'>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => router.push('/new-home')}
                  className='w-10 h-10 flex items-center justify-center bg-purple-500/30 hover:bg-purple-500/40 rounded-lg text-purple-300 transition-all border border-purple-400/30'
                >
                  <Home className='w-5 h-5' />
                </motion.button>
                <h1 className='text-3xl md:text-4xl font-bold text-white drop-shadow-lg'>
                  {t('profile.title', 'profile')}
                </h1>
                <div className='w-10' /> {/* Spacer for centering */}
              </div>
            </motion.div>

            {/* Grid Layout */}
            <div className='grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8'>
              {/* Left Column - Profile Info and Subscription */}
              <div className='lg:col-span-1 space-y-6'>
                <ExperimentalProfileInfo />
                <ExperimentalSubscriptionCard />
              </div>

              {/* Middle Column - Stats */}
              <div className='lg:col-span-1 space-y-6'>
                <ExperimentalUserStats />
              </div>

              {/* Right Column - Game History */}
              <div className='lg:col-span-1 space-y-6'>
                <ExperimentalGameHistory />
              </div>
            </div>

            {/* Achievements Section - Full Width */}
            <div className='mt-6 md:mt-8'>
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
    </AccessGate>
  );
}
