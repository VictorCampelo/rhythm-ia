'use client';

import { ExperimentalCountdownScreen } from './components/ExperimentalCountdownScreen';
import { ExperimentalGameLayout } from './components/ExperimentalGameLayout';
import { ExperimentalGameLoadingScreen } from './components/ExperimentalGameLoadingScreen';
import { PreGameAd } from '@/(pages)/game/components/ads/PreGameAd';
import { useGameLogic } from '@/(pages)/game/hooks/use-game-logic';
import { GameMode } from '@/(pages)/game/utils/health-system';
import { useIntl } from '@/providers/IntlProvider';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';

function GameExperimentalPageContent() {
  const searchParams = useSearchParams();
  const [isMobile, setIsMobile] = useState(false);
  const [showAd, setShowAd] = useState(true);
  const [hasAdFree, setHasAdFree] = useState(false);
  const [adCompleted, setAdCompleted] = useState(false);
  const [gameMode, setGameMode] = useState<GameMode | null>(null);
  const { data: session } = useSession();

  // Get gameMode from URL (from experimental flow)
  useEffect(() => {
    const urlGameMode = searchParams.get('gameMode') as GameMode | null;
    if (urlGameMode && (urlGameMode === 'free' || urlGameMode === 'life')) {
      setGameMode(urlGameMode);
    }
  }, [searchParams]);

  useEffect(() => {
    const checkIsMobile = () =>
      setIsMobile(window.innerWidth < 768 || 'ontouchstart' in window);
    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  useEffect(() => {
    const checkPremiumStatus = async () => {
      if (session?.user?.email) {
        try {
          const response = await fetch('/api/premium-status');
          if (response.ok) {
            const { success, data } = await response.json();
            if (success && data) {
              setHasAdFree(data.hasAdFree);
              if (data.hasAdFree) {
                setShowAd(false);
                setAdCompleted(true);
              }
            }
          }
        } catch (error) {
          console.error('Error checking premium status:', error);
        }
      }
    };
    checkPremiumStatus();
  }, [session]);

  const {
    state,
    performanceMode,
    progress,
    score,
    combo,
    maxCombo,
    accuracy,
    countdown,
    analysis,
    game,
    player,
    togglePause,
    handleRestart,
    resetGame,
    artworkUrl,
  } = useGameLogic({
    isMobile,
    canStartLoading: adCompleted && gameMode !== null,
    skipResultsRedirect: true, // Don't redirect to results page, use experimental results screen
  });

  const songTitle = searchParams.get('title') || undefined;
  const songArtist = searchParams.get('artist') || undefined;

  const handleBackToModeSelection = () => {
    setGameMode(null);
    resetGame();
  };

  if (!gameMode) {
    return (
      <div className='h-screen w-screen flex items-center justify-center bg-slate-900'>
        <div className='text-white'>Loading game mode...</div>
      </div>
    );
  }

  if (showAd && !hasAdFree) {
    return (
      <PreGameAd
        onAdComplete={() => {
          setShowAd(false);
          setAdCompleted(true);
        }}
        onSkip={() => {
          setShowAd(false);
          setAdCompleted(true);
        }}
        canSkip={true}
        skipDelay={5}
      />
    );
  }

  if (state === 'waiting' || state === 'loading') {
    return (
      <ExperimentalGameLoadingScreen
        analysis={analysis}
        progress={progress}
        artworkUrl={artworkUrl}
      />
    );
  }

  const layoutProps = {
    gameState: game.current,
    musicPlayer: player.current,
    state,
    isMobile,
    combo,
    performanceMode,
    score,
    maxCombo,
    accuracy,
    togglePause,
    handleRestart,
    resetGame: handleBackToModeSelection,
    artworkUrl,
    gameMode: gameMode!,
    onGameModeChange: setGameMode,
    songTitle,
    songArtist,
  };

  // Show countdown overlay but keep layout mounted with canvas visible
  if (state === 'countdown') {
    return (
      <div className='relative h-full w-full'>
        <ExperimentalGameLayout {...layoutProps} />
        <div className='absolute inset-0 z-50 pointer-events-none'>
          <ExperimentalCountdownScreen
            countdown={countdown}
            artworkUrl={artworkUrl}
          />
        </div>
      </div>
    );
  }

  return (
    <div className='h-full bg-gradient-to-br from-slate-900 to-gray-900 text-white overflow-hidden'>
      <ExperimentalGameLayout {...layoutProps} />
    </div>
  );
}

export default function GameExperimentalPage() {
  const { t } = useIntl();

  return (
    <div className='h-full'>
      <Suspense
        fallback={
          <div className='flex h-full items-center justify-center bg-gradient-to-br from-slate-900 to-gray-900 text-white'>
            {t('game.loading', 'game')}
          </div>
        }
      >
        <GameExperimentalPageContent />
      </Suspense>
    </div>
  );
}
