'use client';
import CountdownScreen from '@/components/rhythm-game/components/CountdownScreen';
import GameLoadingScreen from '@/components/rhythm-game/components/GameLoadingScreen';
import RhythmGameLayout from '@/components/rhythm-game/components/RhythmGameLayout';
import { useGameLogic } from '@/components/rhythm-game/hooks/useGameLogic';
import { Suspense, useEffect, useState } from 'react';
import { useIntl } from '@/providers/IntlProvider';

function GamePageContent() {
  const [isMobile, setIsMobile] = useState(false);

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
    setPerformanceMode,
    togglePause,
    handleRestart,
    resetGame,
    artworkUrl,
  } = useGameLogic({ isMobile });

  if (state === 'loading') {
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
    resetGame,
    setPerformanceMode,
    artworkUrl,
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
