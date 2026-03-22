'use client';
import CountdownScreen from '@/(pages)/game/components/CountdownScreen';
import GameLoadingScreen from '@/(pages)/game/components/GameLoadingScreen';
import GameModeSelectionScreen from '@/(pages)/game/components/GameModeSelectionScreen';
import RhythmGameLayout from '@/(pages)/game/components/RhythmGameLayout';
import { useGameLogic } from '@/(pages)/game/hooks/use-game-logic';
import { GameMode } from '@/(pages)/game/utils/health-system';
import { useIntl } from '@/providers/IntlProvider';
import { Suspense, useEffect, useState } from 'react';

function GamePageContent() {
  const [isMobile, setIsMobile] = useState(false);
  const [gameMode, setGameMode] = useState<GameMode | null>(null);
  const [showModeSelection, setShowModeSelection] = useState(true);

  useEffect(() => {
    const checkIsMobile = () =>
      setIsMobile(window.innerWidth < 768 || 'ontouchstart' in window);
    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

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
    canStartLoading: gameMode !== null,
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
  };

  return (
    <div className='h-full min-h-0 flex flex-col bg-gradient-to-br from-slate-900 to-gray-900 text-white overflow-hidden'>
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
