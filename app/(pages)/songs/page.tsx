'use client';
import { CollectionTab } from '@/(pages)/songs/tabs/CollectionTab';
import { DailyChallengesTab } from '@/(pages)/songs/tabs/DailyChallengesTab';
import { SeasonsTab } from '@/(pages)/songs/tabs/SeasonsTab';
import { UploadsTab } from '@/(pages)/songs/tabs/UploadsTab';
import { WeeklyTab } from '@/(pages)/songs/tabs/WeeklyTab';
import { AnimatedBackground } from '@/components/layout/AnimatedBackground';
import { AccessGate } from '@/components/premium/AccessGate';
import { Button } from '@/components/ui/button';
import { FEATURE_ACCESS } from '@/constants/access-control';
import { DEBUG_MODE } from '@/constants/debug';
import { SPACING, TOUCH_TARGETS, TYPOGRAPHY } from '@/constants/design-system';
import { UPLOADS_TEST_MODE } from '@/constants/feature-flags';
import { useAccessControl } from '@/hooks/use-access-control';
import { Music as MusicType } from '@/lib/types/collections';
import { Difficulty } from '@/lib/types/game-canvas-types';
import { useIntl } from '@/providers/IntlProvider';
import {
  Calendar,
  Crown,
  FileMusic,
  Music,
  Target,
  UploadCloud,
  Users,
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { RefObject, Suspense, useEffect, useRef, useState } from 'react';
import { CommunityGalleryTab } from './tabs/CommunityGalleryTab';
import LibraryTab from './tabs/LibraryTab';

function SongsPageContent() {
  const { t } = useIntl();
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState<
    | 'seasons'
    | 'weekly'
    | 'library'
    | 'uploads'
    | 'challenges'
    | 'collection'
    | 'community'
  >('library');
  const router = useRouter();
  const searchParams = useSearchParams();
  const fileInput = useRef<HTMLInputElement | null>(null);
  const { data: session } = useSession();
  const { canAccess } = useAccessControl();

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
      requiredFeature: 'MUSIC_LIBRARY_BASIC' as keyof typeof FEATURE_ACCESS,
    },
    {
      id: 'community',
      label: 'Community Gallery',
      icon: Users,
      gradient: 'from-green-600 to-emerald-600',
      shadowColor: 'shadow-green-500/25',
      requiredFeature: 'MUSIC_LIBRARY_BASIC' as keyof typeof FEATURE_ACCESS,
    },
    {
      id: 'challenges',
      label: t('tabs.challenges.label', 'songs'),
      icon: Target,
      gradient: 'from-orange-600 to-red-600',
      shadowColor: 'shadow-orange-500/25',
      requiredFeature: 'GAME_BASIC' as keyof typeof FEATURE_ACCESS,
    },
    {
      id: 'seasons',
      label: t('tabs.seasons.label', 'songs'),
      icon: Crown,
      gradient: 'from-purple-600 to-pink-600',
      shadowColor: 'shadow-purple-500/25',
      requiredFeature: 'MUSIC_LIBRARY_FULL' as keyof typeof FEATURE_ACCESS,
    },
    {
      id: 'weekly',
      label: t('tabs.weekly.label', 'songs'),
      icon: Calendar,
      gradient: 'from-yellow-600 to-orange-600',
      shadowColor: 'shadow-yellow-500/25',
      requiredFeature: 'MUSIC_LIBRARY_FULL' as keyof typeof FEATURE_ACCESS,
    },
    {
      id: 'uploads',
      label: t('tabs.uploads.label', 'songs'),
      icon: UploadCloud,
      gradient: 'from-emerald-600 to-teal-600',
      shadowColor: 'shadow-emerald-500/25',
      requiredFeature: 'UPLOAD_BASIC' as keyof typeof FEATURE_ACCESS,
    },
    {
      id: 'collection',
      label: t('tabs.collection.label', 'songs'),
      icon: FileMusic,
      gradient: 'from-blue-600 to-cyan-600',
      shadowColor: 'shadow-blue-500/25',
      requiredFeature: 'STUDIO_BASIC' as keyof typeof FEATURE_ACCESS,
    },
  ];

  return (
    <div className='h-full flex flex-col bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 relative overflow-hidden'>
      <AnimatedBackground />

      <div className='absolute inset-0'>
        <div className='absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,rgba(120,119,198,0.12),transparent_60%)]' />
        <div className='absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,119,198,0.08),transparent_60%)]' />
        <div className='absolute inset-0 bg-[radial-gradient(circle_at_40%_40%,rgba(59,130,246,0.06),transparent_60%)]' />
        <div className='absolute inset-0 bg-gradient-to-t from-slate-950/20 via-transparent to-slate-950/10' />
      </div>

      <div className='relative z-10 flex-1 flex flex-col min-h-0'>
        <header
          className='flex-shrink-0'
          style={{
            paddingTop: SPACING['2xl'],
            paddingBottom: SPACING.lg,
            paddingLeft: SPACING.lg,
            paddingRight: SPACING.lg,
          }}
        >
          <div className='text-center mx-auto'>
            <div className='flex justify-center'>
              <nav
                className='bg-slate-900/60 backdrop-blur-xl rounded-xl border border-slate-700/50'
                style={{ padding: SPACING.xs }}
              >
                <div
                  className='flex flex-wrap justify-center'
                  style={{ gap: SPACING.xs }}
                >
                  {tabs.map(tab => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    const hasAccess = canAccess(tab.requiredFeature);

                    return (
                      <Button
                        key={tab.id}
                        variant='ghost'
                        onClick={() => setActiveTab(tab.id as any)}
                        disabled={!hasAccess}
                        className={`
                            relative flex items-center justify-center rounded-lg transition-all duration-300 font-medium
                            ${(() => {
                              if (isActive) {
                                return `bg-gradient-to-r ${tab.gradient} text-white shadow-lg ${tab.shadowColor}`;
                              }
                              if (hasAccess) {
                                return 'text-slate-400 hover:text-white hover:bg-slate-800/60';
                              }
                              return 'text-slate-500 opacity-50 cursor-not-allowed';
                            })()}
                          `}
                        style={{
                          minHeight: TOUCH_TARGETS.medium,
                          paddingLeft: SPACING.md,
                          paddingRight: SPACING.md,
                          paddingTop: SPACING.sm,
                          paddingBottom: SPACING.sm,
                          gap: SPACING.xs,
                          fontSize: TYPOGRAPHY.fontSize.sm,
                        }}
                      >
                        <Icon className='w-4 h-4 flex-shrink-0' />
                        <span className='hidden sm:inline whitespace-nowrap'>
                          {tab.label}
                        </span>
                        {!hasAccess && (
                          <Crown className='w-3 h-3 text-yellow-400 ml-1' />
                        )}
                      </Button>
                    );
                  })}
                </div>
              </nav>
            </div>
          </div>
        </header>

        <main
          className='flex-1 min-h-0 flex flex-col overflow-y-auto scrollbar-hide'
          style={{
            paddingLeft: SPACING.lg,
            paddingRight: SPACING.lg,
            paddingBottom: SPACING.lg,
          }}
        >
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
              {activeTab === 'challenges' && (
                <AccessGate feature='GAME_BASIC'>
                  <DailyChallengesTab onStartPreloaded={handleStartPreloaded} />
                </AccessGate>
              )}
              {activeTab === 'seasons' && (
                <AccessGate feature='MUSIC_LIBRARY_FULL'>
                  <SeasonsTab onStartPreloaded={handleStartPreloaded} />
                </AccessGate>
              )}
              {activeTab === 'weekly' && (
                <AccessGate feature='MUSIC_LIBRARY_FULL'>
                  <WeeklyTab onStartPreloaded={handleStartPreloaded} />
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
                  <CollectionTab onStartPreloaded={handleStartPreloaded} />
                </AccessGate>
              )}
            </div>
          </div>
        </main>
      </div>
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
