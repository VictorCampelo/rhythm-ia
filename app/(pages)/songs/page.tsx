'use client';
import { CollectionTab } from '@/(pages)/songs/tabs/CollectionTab';
import { UploadsTab } from '@/(pages)/songs/tabs/UploadsTab';
import { AnimatedBackground } from '@/components/layout/AnimatedBackground';
import { SongsLoadingScreen } from '@/components/loading/SongsLoadingScreen';
import { AccessGate } from '@/components/premium/AccessGate';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { FEATURE_ACCESS } from '@/constants/access-control';
import { DEBUG_MODE } from '@/constants/debug';
import { SPACING } from '@/constants/design-system';
import { UPLOADS_TEST_MODE } from '@/constants/feature-flags';
import { useUserData } from '@/contexts/UserDataContext';
import { useAccessControl } from '@/hooks/use-access-control';
import { Music as MusicType } from '@/lib/types/collections';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { useIntl } from '@/providers/IntlProvider';
import { Crown, FileMusic, Music, UploadCloud, Users } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { RefObject, Suspense, useEffect, useRef, useState } from 'react';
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
  const searchParams = useSearchParams();
  const fileInput = useRef<HTMLInputElement | null>(null);
  const { data: session } = useSession();
  const { canAccess } = useAccessControl();
  const { loading: userDataLoading, data: userData } = useUserData();

  const isLoading = userDataLoading || !userData;

  const isLoggedIn = !!session?.user;

  useEffect(() => {
    const err = searchParams.get('error');
    if (err) {
      router.replace('/songs', { scroll: false });
    }
  }, [searchParams, router]);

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

          <div className='absolute inset-0'>
            <div className='absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,rgba(120,119,198,0.12),transparent_60%)]' />
            <div className='absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,119,198,0.08),transparent_60%)]' />
            <div className='absolute inset-0 bg-[radial-gradient(circle_at_40%_40%,rgba(59,130,246,0.06),transparent_60%)]' />
            <div className='absolute inset-0 bg-gradient-to-t from-slate-950/20 via-transparent to-slate-950/10' />
          </div>

          <div className='relative z-10 flex-1 flex flex-col min-h-0'>
            <div
              className='flex flex-col md:grid md:items-stretch gap-4 md:gap-6 flex-1 min-h-0 max-h-[calc(100vh-4rem)]'
              style={{
                paddingTop: SPACING['2xl'],
                paddingLeft: SPACING.lg,
                paddingRight: SPACING.lg,
                paddingBottom: SPACING.lg,
                gridTemplateColumns: '56px 1fr',
                alignItems: 'stretch',
              }}
            >
              <aside className='flex-shrink-0 md:justify-self-start md:self-stretch w-full md:w-14 flex items-center z-50'>
                <nav className='bg-slate-900/60 backdrop-blur-xl rounded-xl border border-slate-700/50 px-2 py-2 md:py-3 w-full'>
                  <TooltipProvider delayDuration={100}>
                    <div
                      className='flex md:flex-col items-center justify-between md:justify-center'
                      style={{ gap: SPACING.xs }}
                    >
                      {tabs.map(tab => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        const hasAccess = canAccess(tab.requiredFeature);

                        return (
                          <Tooltip key={tab.id}>
                            <TooltipTrigger asChild>
                              <Button
                                variant='ghost'
                                onClick={() => setActiveTab(tab.id as any)}
                                disabled={!hasAccess}
                                className={`
                                  relative flex items-center justify-center rounded-lg transition-all duration-200 font-medium
                                  w-10 h-10 md:w-10 md:h-10
                                  ${(() => {
                                    if (isActive) {
                                      return `bg-gradient-to-br ${tab.gradient} text-white shadow-md ${tab.shadowColor}`;
                                    }
                                    if (hasAccess) {
                                      return 'text-slate-300 hover:text-white hover:bg-slate-800/60';
                                    }
                                    return 'text-slate-500 opacity-50 cursor-not-allowed';
                                  })()}
                                `}
                              >
                                <Icon className='w-4 h-4 flex-shrink-0' />
                                <span className='sr-only'>{tab.label}</span>
                                {!hasAccess && (
                                  <Crown className='w-3 h-3 text-yellow-400 absolute -top-1 -right-1' />
                                )}
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent
                              side='right'
                              sideOffset={12}
                              className={`
                                z-[100] px-4 py-2.5 rounded-xl border-0
                                bg-gradient-to-r ${tab.tooltipGradient}
                                text-white font-semibold text-sm
                                shadow-2xl shadow-black/40
                                backdrop-blur-xl
                                animate-in fade-in-0 zoom-in-95 slide-in-from-left-2
                                duration-200
                                before:absolute before:inset-0 before:rounded-xl before:bg-white/10 before:backdrop-blur-sm
                                relative overflow-hidden
                              `}
                            >
                              <div className='absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-black/20 rounded-xl' />
                              <div className='absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent' />
                              <div className='absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-black/30 to-transparent' />
                              <div className='relative flex items-center gap-2'>
                                <Icon className='w-4 h-4 drop-shadow-sm' />
                                <span className='drop-shadow-sm'>
                                  {tab.label}
                                </span>
                              </div>
                              {!hasAccess && (
                                <div className='relative flex items-center gap-1 mt-1 text-xs text-white/80'>
                                  <Crown className='w-3 h-3 text-yellow-300' />
                                  <span>Premium</span>
                                </div>
                              )}
                            </TooltipContent>
                          </Tooltip>
                        );
                      })}
                    </div>
                  </TooltipProvider>
                </nav>
              </aside>

              <main className='flex-1 w-full min-w-0 min-h-0 flex flex-col overflow-y-auto scrollbar-hide'>
                <div className='w-full bg-slate-900/40 backdrop-blur-xl rounded-xl border border-slate-700/50 shadow-2xl overflow-hidden flex-1 flex flex-col'>
                  <div
                    className='h-full overflow-y-auto scrollbar-hide'
                    style={{ padding: SPACING['md'] }}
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
                          fileInput={fileInput as RefObject<HTMLInputElement>}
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
                  </div>
                </div>
              </main>
            </div>
          </div>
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
