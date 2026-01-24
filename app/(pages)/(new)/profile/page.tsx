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
import { ExperimentalTwoColumnLayout } from '../experimental/components/ExperimentalTwoColumnLayout';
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
      href: '/community',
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

  // Left Panel Content
  const leftPanelContent = (
    <>
      <ExperimentalProfileInfo />
      <ExperimentalSubscriptionCard />
    </>
  );

  // Right Panel Content
  const rightPanelContent = (
    <>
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
    </>
  );

  return (
    <AccessGate feature='USER_PROFILE'>
      <ExperimentalTwoColumnLayout
        leftPanelContent={leftPanelContent}
        leftPanelWidth='md:w-[40%] lg:w-[38%]'
        rightPanelContent={rightPanelContent}
        headerGradient='from-indigo-500/10 via-purple-500/5 to-indigo-500/10'
        showFloatingElements={true}
        volume={volume}
        onVolumeChange={setVolume}
        menuItems={menuItems}
        isMobile={isMobile}
      />
    </AccessGate>
  );
}
