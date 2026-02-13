'use client';
import { SongsLoadingScreen } from '@/(pages)/songs/components/SongsLoadingScreen';
import { CollectionTab } from '@/(pages)/songs/tabs/CollectionTab';
import { UploadsTab } from '@/(pages)/songs/tabs/UploadsTab';
import { AnimatedBackground } from '@/components/layout/AnimatedBackground';
import { AccessGate } from '@/components/premium/AccessGate';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { FEATURE_ACCESS } from '@/constants/access-control';
import { DEBUG_MODE } from '@/constants/debug';
import { UPLOADS_TEST_MODE } from '@/constants/feature-flags';
import { useUserData } from '@/contexts/UserDataContext';
import { useAccessControl } from '@/hooks/use-access-control';
import { Music as MusicType } from '@/lib/types/collections';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { useIntl } from '@/providers/IntlProvider';
import { AnimatePresence, motion } from 'framer-motion';
import { Crown, FileMusic, Music, UploadCloud, Users } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { RefObject, Suspense, useRef, useState } from 'react';
import { CommunityGalleryTab } from './tabs/CommunityGalleryTab';
import LibraryTab from './tabs/LibraryTab';
import { PremiumSongsTab } from './tabs/PremiumSongsTab';

function SongsPageContent() {
  const { t } = useIntl();
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState<
    'library' | 'uploads' | 'collection' | 'community' | 'premium'
  >('library');
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement | null>(null);
  const { data: session } = useSession();
  const { canAccess } = useAccessControl();
  const { loading: userDataLoading, data: userData } = useUserData();
  const isLoggedIn = !!session?.user;

  const isLoading = userDataLoading || !userData;

  const onFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isLoggedIn && !DEBUG_MODE) {
      alert(t('page.loginRequired', 'songs'));
      return;
    }
    const f = e.target.files?.[0];
    if (f && f.type.startsWith('audio/')) {
      setAudioFile(f);
    } else {
      setAudioFile(null);
    }
  };

  const handleStartPreloaded = (music: MusicType, difficulty: Difficulty) => {
    const baseJsonUrl = music.jsonUrl.replace('.json', '');
    const jsonUrlWithDifficulty = `${baseJsonUrl}-${difficulty}.json`;

    const params = new URLSearchParams({
      songId: music.songId,
      title: music.title,
      artist: music.artist,
      musicUrl: music.musicUrl,
      imageUrl: music.imageUrl,
      jsonUrl: jsonUrlWithDifficulty,
      difficulty: difficulty,
    });
    router.push(`/game?${params.toString()}`);
  };

  const startUploaded = async (difficulty: string) => {
    if (!isLoggedIn && !DEBUG_MODE && !UPLOADS_TEST_MODE) {
      alert(t('page.loginRequiredPlay', 'songs'));
      return;
    }
    if (audioFile && (isLoggedIn || DEBUG_MODE || UPLOADS_TEST_MODE)) {
      const objectUrl = URL.createObjectURL(audioFile);
      router.push(
        `/game?uploadedUrl=${encodeURIComponent(
          objectUrl
        )}&fileName=${encodeURIComponent(audioFile.name)}&difficulty=${difficulty}`
      );
    }
  };

  const tabs = [
    {
      id: 'library',
      label: t('tabs.library.label', 'songs'),
      icon: Music,
      gradient: 'from-indigo-600 to-purple-600',
      shadowColor: 'shadow-indigo-500/25',
      tooltipGradient: 'from-indigo-500 via-purple-500 to-pink-500',
      requiredFeature: 'MUSIC_LIBRARY_BASIC' as keyof typeof FEATURE_ACCESS,
    },
    {
      id: 'community',
      label: t('tabs.communityGallery.label', 'songs'),
      icon: Users,
      gradient: 'from-green-600 to-emerald-600',
      shadowColor: 'shadow-green-500/25',
      tooltipGradient: 'from-green-500 via-emerald-500 to-teal-500',
      requiredFeature: 'MUSIC_LIBRARY_BASIC' as keyof typeof FEATURE_ACCESS,
    },
    {
      id: 'premium',
      label: t('tabs.premium.label', 'songs'),
      icon: Crown,
      gradient: 'from-yellow-600 to-amber-600',
      shadowColor: 'shadow-yellow-500/25',
      tooltipGradient: 'from-yellow-500 via-amber-500 to-orange-500',
      requiredFeature: 'MUSIC_LIBRARY_BASIC' as keyof typeof FEATURE_ACCESS,
    },
    {
      id: 'uploads',
      label: t('tabs.uploads.label', 'songs'),
      icon: UploadCloud,
      gradient: 'from-emerald-600 to-teal-600',
      shadowColor: 'shadow-emerald-500/25',
      tooltipGradient: 'from-emerald-500 via-teal-500 to-cyan-500',
      requiredFeature: 'UPLOAD_BASIC' as keyof typeof FEATURE_ACCESS,
    },
    {
      id: 'collection',
      label: t('tabs.collection.label', 'songs'),
      icon: FileMusic,
      gradient: 'from-blue-600 to-cyan-600',
      shadowColor: 'shadow-blue-500/25',
      tooltipGradient: 'from-blue-500 via-cyan-500 to-sky-500',
      requiredFeature: 'STUDIO_BASIC' as keyof typeof FEATURE_ACCESS,
    },
  ];

  return (
    <div className='h-full flex flex-col bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 relative overflow-hidden'>
      {isLoading ? (
        <SongsLoadingScreen />
      ) : (
        <>
          <AnimatedBackground />

          <div className='absolute inset-0 pointer-events-none'>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1 }}
              className='absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,rgba(120,119,198,0.15),transparent_50%)]'
            />
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.2 }}
              className='absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,119,198,0.1),transparent_50%)]'
            />
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.4 }}
              className='absolute inset-0 bg-[radial-gradient(circle_at_40%_40%,rgba(59,130,246,0.08),transparent_50%)]'
            />
          </div>
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className='relative z-10 flex-1 flex flex-col min-h-0'
          >
            <div className='flex flex-row flex-1 min-h-0 overflow-hidden'>
              {/* Side Navigation Bar (Desktop) */}
              <motion.nav
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.2 }}
                className='hidden md:flex flex-shrink-0 p-3 md:p-4 z-50'
              >
                <div className='bg-slate-900/60 backdrop-blur-xl rounded-2xl border border-white/10 p-2 shadow-lg h-fit'>
                  <TooltipProvider delayDuration={0}>
                    <div className='flex flex-col items-center gap-1.5'>
                      {tabs.map((tab, index) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        const hasAccess = canAccess(tab.requiredFeature);

                        return (
                          <Tooltip key={tab.id}>
                            <TooltipTrigger asChild>
                              <motion.button
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{
                                  duration: 0.2,
                                  delay: index * 0.04,
                                }}
                                onClick={() =>
                                  hasAccess && setActiveTab(tab.id as any)
                                }
                                disabled={!hasAccess}
                                className={`
                                  relative w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200
                                  ${
                                    isActive
                                      ? `text-white bg-gradient-to-br ${tab.gradient} ${tab.shadowColor} shadow-lg`
                                      : hasAccess
                                        ? 'text-slate-400 hover:text-white hover:bg-white/5'
                                        : 'text-slate-600 cursor-not-allowed'
                                  }
                                `}
                              >
                                <Icon className='w-5 h-5' />
                                {!hasAccess && (
                                  <Crown className='w-2.5 h-2.5 text-yellow-400 absolute -top-0.5 -right-0.5' />
                                )}
                              </motion.button>
                            </TooltipTrigger>
                            <TooltipContent
                              side='right'
                              sideOffset={8}
                              className='px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs font-medium'
                            >
                              <span>{tab.label}</span>
                              {!hasAccess && (
                                <span className='ml-1.5 text-yellow-400 text-[10px]'>
                                  Premium
                                </span>
                              )}
                            </TooltipContent>
                          </Tooltip>
                        );
                      })}
                    </div>
                  </TooltipProvider>
                </div>
              </motion.nav>

              <div className='flex flex-col flex-1 min-h-0 min-w-0 overflow-hidden p-3 md:p-4 md:pl-0'>
                {/* Main Content */}
                <motion.main
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.1 }}
                  className='flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden'
                >
                  <div className='w-full bg-slate-900/50 backdrop-blur-2xl rounded-2xl border border-white/5 shadow-2xl shadow-black/30 overflow-hidden flex-1 flex flex-col min-w-0'>
                    <AnimatePresence mode='wait'>
                      <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.25 }}
                        className='h-full min-w-0 flex flex-col'
                      >
                        {activeTab === 'library' && (
                          <AccessGate feature='MUSIC_LIBRARY_BASIC'>
                            <LibraryTab
                              onStartPreloaded={handleStartPreloaded}
                              isLoggedIn={isLoggedIn}
                            />
                          </AccessGate>
                        )}
                        {activeTab === 'community' && (
                          <AccessGate feature='MUSIC_LIBRARY_BASIC'>
                            <CommunityGalleryTab />
                          </AccessGate>
                        )}
                        {activeTab === 'uploads' && (
                          <AccessGate feature='UPLOAD_BASIC'>
                            <UploadsTab
                              fileInput={
                                fileInput as RefObject<HTMLInputElement>
                              }
                              isLoggedIn={isLoggedIn}
                              onFileUpload={onFileUpload}
                              audioFile={audioFile}
                              startUploaded={startUploaded}
                            />
                          </AccessGate>
                        )}
                        {activeTab === 'collection' && (
                          <AccessGate feature='STUDIO_BASIC'>
                            <CollectionTab
                              onStartPreloaded={handleStartPreloaded}
                            />
                          </AccessGate>
                        )}
                        {activeTab === 'premium' && (
                          <AccessGate feature='MUSIC_LIBRARY_BASIC'>
                            <PremiumSongsTab />
                          </AccessGate>
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </motion.main>
              </div>
            </div>

            {/* Bottom Navigation Bar (Mobile) */}
            <motion.nav
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.2 }}
              className='flex-shrink-0 p-3 pb-4 md:hidden z-50'
            >
              <div className='bg-slate-900/70 backdrop-blur-xl rounded-full border border-white/10 px-4 py-2 shadow-lg mx-auto w-fit'>
                <div className='flex items-center gap-1'>
                  {tabs.map(tab => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    const hasAccess = canAccess(tab.requiredFeature);

                    return (
                      <motion.button
                        key={tab.id}
                        onClick={() => hasAccess && setActiveTab(tab.id as any)}
                        disabled={!hasAccess}
                        animate={{ scale: isActive ? 1.1 : 1 }}
                        transition={{
                          type: 'spring',
                          stiffness: 400,
                          damping: 25,
                        }}
                        className={`
                          relative w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-200
                          ${
                            isActive
                              ? `text-white bg-gradient-to-br ${tab.gradient} ${tab.shadowColor} shadow-lg`
                              : hasAccess
                                ? 'text-slate-400 hover:text-white'
                                : 'text-slate-600 cursor-not-allowed'
                          }
                        `}
                      >
                        <Icon className='w-5 h-5' />
                        {isActive && (
                          <motion.div
                            layoutId='activeIndicatorBottom'
                            className='absolute -bottom-1 w-1 h-1 bg-white rounded-full'
                            transition={{
                              type: 'spring',
                              bounce: 0.3,
                              duration: 0.4,
                            }}
                          />
                        )}
                        {!hasAccess && (
                          <Crown className='w-2.5 h-2.5 text-yellow-400 absolute -top-0.5 -right-0.5' />
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </motion.nav>
          </motion.div>
        </>
      )}
    </div>
  );
}

export default function SongsPage() {
  const { t } = useIntl();

  return (
    <Suspense
      fallback={
        <div className='h-full bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center'>
          <div className='text-white text-xl'>{t('page.loading', 'songs')}</div>
        </div>
      }
    >
      <SongsPageContent />
    </Suspense>
  );
}
