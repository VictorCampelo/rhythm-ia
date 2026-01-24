'use client';

import { AccessGate } from '@/components/premium/AccessGate';
import { useAchievements } from '@/hooks/use-achievements';
import { useIntl } from '@/providers/IntlProvider';
import { FileMusic, Music, UploadCloud, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ExperimentalTwoColumnLayout } from '../experimental/components/ExperimentalTwoColumnLayout';
import { ExperimentalAchievementsSection } from './components/ExperimentalAchievementsSection';
import { ExperimentalGameHistory } from './components/ExperimentalGameHistory';
import { ExperimentalProfileInfo } from './components/ExperimentalProfileInfo';
import { ExperimentalSubscriptionCard } from './components/ExperimentalSubscriptionCard';
import { ExperimentalUserStats } from './components/ExperimentalUserStats';

export default function ProfilePage() {
  const { t } = useIntl();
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
      id: 'community-gallery',
      label: t('tabs.communityGallery.label', 'Community Music'),
      icon: Users,
      href: '/community-gallery',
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
    a => a.rarity === 'epic' || a.rarity === 'legendary'
  );
  const unlockedTrophiesCount = trophyAchievements.filter(a =>
    userAchievements.some(ua => ua.achievementId === a.id)
  ).length;

  // Left Panel Content
  const leftPanelContent = (
    <div className='flex flex-col gap-3 lg:h-full'>
      <div className='flex-1 min-h-0'>
        <ExperimentalProfileInfo />
      </div>
      <div>
        <ExperimentalSubscriptionCard variant='compact' />
      </div>
    </div>
  );

  // Right Panel Content
  const rightPanelContent = (
    <div className='flex flex-col gap-3 lg:grid lg:grid-cols-[0.6fr,0.4fr] lg:min-h-0 lg:h-full'>
      <div className='flex flex-col gap-3 lg:min-h-0'>
        <div className='lg:flex-1 lg:min-h-0 flex flex-col'>
          <ExperimentalUserStats />
        </div>
        <div className='lg:flex-1 lg:min-h-0 flex flex-col'>
          <ExperimentalAchievementsSection
            unlockedCount={unlockedCount}
            totalCount={totalCount}
            unlockedTrophiesCount={unlockedTrophiesCount}
            loading={loading}
            variant='compact'
          />
        </div>
      </div>
      <div className='flex flex-col lg:min-h-0'>
        <div className='lg:flex-1 lg:min-h-0 flex flex-col'>
          <ExperimentalGameHistory variant='compact' />
        </div>
      </div>
    </div>
  );

  return (
    <AccessGate feature='USER_PROFILE'>
      <ExperimentalTwoColumnLayout
        leftPanelContent={leftPanelContent}
        leftPanelWidth='md:w-[40%] lg:w-[38%]'
        rightPanelContent={rightPanelContent}
        headerGradient='from-pink-500/20 via-blue-500/15 to-teal-500/20'
        showFloatingElements={true}
        volume={volume}
        onVolumeChange={setVolume}
        menuItems={menuItems}
        isMobile={isMobile}
      />
    </AccessGate>
  );
}
