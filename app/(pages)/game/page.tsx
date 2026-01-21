'use client';
import CountdownScreen from '@/(pages)/game/components/CountdownScreen';
import GameLoadingScreen from '@/(pages)/game/components/GameLoadingScreen';
import GameModeSelectionScreen from '@/(pages)/game/components/GameModeSelectionScreen';
import RhythmGameLayout from '@/(pages)/game/components/RhythmGameLayout';
import { PreGameAd } from '@/(pages)/game/components/ads/PreGameAd';
import { useGameLogic } from '@/(pages)/game/hooks/use-game-logic';
import { GameMode } from '@/(pages)/game/utils/health-system';
import { useIntl } from '@/providers/IntlProvider';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';

function GamePageContent() {
  const searchParams = useSearchParams();
  const [isMobile, setIsMobile] = useState(false);
  const [showAd, setShowAd] = useState(true);
  const [hasAdFree, setHasAdFree] = useState(false);
  const [adCompleted, setAdCompleted] = useState(false);
  const [gameMode, setGameMode] = useState<GameMode | null>(null);
  const [showModeSelection, setShowModeSelection] = useState(true);
  const { data: session } = useSession();

  // Check if gameMode is provided in URL (from experimental flow)
  useEffect(() => {
    const urlGameMode = searchParams.get('gameMode') as GameMode | null;
    if (urlGameMode && (urlGameMode === 'free' || urlGameMode === 'life')) {
      setGameMode(urlGameMode);
      setShowModeSelection(false);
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
  });

  const handleModeSelected = (mode: GameMode) => {
    setGameMode(mode);
    setShowModeSelection(false);
  };

  const handleBackToModeSelection = () => {
    setGameMode(null);
    setShowModeSelection(true);
    resetGame();
  };

  if (showModeSelection) {
    return (
      <GameModeSelectionScreen
        onModeSelected={handleModeSelected}
        artworkUrl={artworkUrl}
      />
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
      <GameLoadingScreen
        analysis={analysis}
        progress={progress}
        artworkUrl={artworkUrl}
      />
    );
  }

  if (state === 'countdown') {
    return <CountdownScreen countdown={countdown} />;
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
  };

  return (
    <div className='h-full bg-gradient-to-br from-slate-900 to-gray-900 text-white overflow-hidden'>
      <RhythmGameLayout {...layoutProps} />
    </div>
  );
}

export default function GamePage() {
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
        <GamePageContent />
      </Suspense>
    </div>
  );
}
