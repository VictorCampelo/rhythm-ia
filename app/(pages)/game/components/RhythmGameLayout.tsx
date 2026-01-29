import GameCanvas from '@/(pages)/game/components/GameCanvas';
import GameModeSelector, {
  CompactGameModeSelector,
} from '@/(pages)/game/components/GameModeSelector';
import GameOverModal from '@/(pages)/game/components/GameOverModal';
import HealthBar from '@/(pages)/game/components/HealthBar';
import { useHealthSystem } from '@/(pages)/game/hooks/use-health-system';
import { GameMode } from '@/(pages)/game/utils/health-system';
import { Button } from '@/components/ui/button';
import { GameState } from '@/lib/processing/game-processing/game-state';
import { useIntl } from '@/providers/IntlProvider';
import { Music, Pause, Play, RotateCcw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { MusicPlayer } from '../../../lib/utils/music-player';

interface MobileLayoutProps {
  gameState: GameState | null;
  musicPlayer: MusicPlayer | null;
  state: 'playing' | 'paused' | 'finished';
  isMobile: boolean;
  combo: number;
  performanceMode: boolean;
  score: number;
  maxCombo: number;
  accuracy: number;
  togglePause: () => void;
  handleRestart: () => void;
  resetGame: () => void;
  artworkUrl: string | null;
  gameMode: GameMode;
  onGameModeChange: (mode: GameMode) => void;
}

export default function GameLayout({
  gameState,
  musicPlayer,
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
  artworkUrl,
  gameMode,
  onGameModeChange,
}: MobileLayoutProps) {
  const { t } = useIntl();
  const router = useRouter();
  const [showGameOverModal, setShowGameOverModal] = useState(false);

  // Health system integration
  const {
    healthState,
    processHit,
    reset: resetHealth,
    isInDangerZone,
  } = useHealthSystem({
    gameMode,
    onGameOver: () => {
      // Handle game over - pause music and show game over modal
      togglePause();
      // Show game over modal
      setShowGameOverModal(true);
    },
    onHealthChange: () => {
      // Optional: handle health changes for UI feedback
    },
  });

  // Process hits and update health
  const handleHitWithHealth = useCallback(
    (accuracy: 'perfect' | 'good' | 'ok' | 'miss') => {
      console.log(
        'RhythmGameLayout handleHitWithHealth:',
        accuracy,
        'Game mode:',
        gameMode
      );
      if (gameMode === 'life') {
        processHit(accuracy);
      }
    },
    [processHit, gameMode]
  );

  // Handle game over modal actions
  const handleGameOverRestart = () => {
    setShowGameOverModal(false);
    resetHealth(gameMode);
    handleRestart(); // Call the restart prop
  };

  const handleGameOverQuit = () => {
    setShowGameOverModal(false);
    resetGame(); // Go back to mode selection
  };

  // Navigate back to song selection
  const handleBackToSongs = () => {
    router.push('/songs');
  };

  // Reset health when game mode changes
  useEffect(() => {
    resetHealth(gameMode);
  }, [gameMode, resetHealth]);
  const backgroundStyle = artworkUrl
    ? {
        backgroundImage: `url(${artworkUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundColor: '#000',
      }
    : {};

  return (
    <div
      className='flex flex-col h-full overflow-hidden bg-gray-900 relative'
      style={backgroundStyle}
    >
      {/* Overlay com blur e transparência */}
      {artworkUrl && (
        <div className='absolute inset-0 z-0 bg-black/40 backdrop-blur-sm'></div>
      )}
      {!artworkUrl && performanceMode && (
        <div className='absolute inset-0 z-0 bg-[rgba(26,13,26,0.6)]'></div>
      )}
      {!artworkUrl && !performanceMode && (
        <div className='absolute inset-0 z-0 bg-black/40'></div>
      )}
      {/* Conteúdo do jogo */}
      <div className='flex flex-col h-full min-h-0 z-10 relative'>
        <div className='shrink-0 py-2 px-2 sm:py-3 sm:px-4 bg-black/80 backdrop-blur-xl'>
          <div className='grid grid-cols-4 gap-1 sm:gap-2 md:gap-4 max-w-3xl mx-auto min-w-0'>
            {/* SCORE */}
            <div className='relative text-center overflow-hidden rounded-lg sm:rounded-xl bg-gradient-to-br from-purple-900/30 to-purple-800/10 border-t border-purple-400/30 min-w-0'>
              <div className='absolute -top-2 -left-2 w-10 h-10 sm:w-16 sm:h-16 bg-purple-500/10 rounded-full blur-xl' />
              <div className='px-1.5 py-1.5 sm:px-3 sm:py-3 relative z-10'>
                <div className='text-purple-300 font-bold tracking-wider text-[9px] sm:text-xs uppercase mb-0.5 truncate'>
                  {t('gameLayout.score', 'rhythmGame')}
                </div>
                <div className='text-white font-bold text-sm sm:text-xl lg:text-2xl leading-none drop-shadow-[0_0_8px_rgba(168,85,247,0.5)] truncate'>
                  {score.toLocaleString()}
                </div>
              </div>
            </div>

            {/* COMBO */}
            <div className='relative text-center overflow-hidden rounded-lg sm:rounded-xl bg-gradient-to-br from-orange-900/30 to-orange-800/10 border-t border-orange-400/30 min-w-0'>
              <div className='absolute -top-2 -left-2 w-10 h-10 sm:w-16 sm:h-16 bg-orange-500/10 rounded-full blur-xl' />
              <div className='px-1.5 py-1.5 sm:px-3 sm:py-3 relative z-10'>
                <div className='text-orange-300 font-bold tracking-wider text-[9px] sm:text-xs uppercase mb-0.5 truncate'>
                  {t('gameLayout.combo', 'rhythmGame')}
                </div>
                <div className='text-white font-bold text-sm sm:text-xl lg:text-2xl leading-none drop-shadow-[0_0_8px_rgba(249,115,22,0.5)]'>
                  {combo}x
                </div>
              </div>
            </div>

            {/* MAX COMBO */}
            <div className='relative text-center overflow-hidden rounded-lg sm:rounded-xl bg-gradient-to-br from-pink-900/30 to-pink-800/10 border-t border-pink-400/30 min-w-0'>
              <div className='absolute -top-2 -left-2 w-10 h-10 sm:w-16 sm:h-16 bg-pink-500/10 rounded-full blur-xl' />
              <div className='px-1.5 py-1.5 sm:px-3 sm:py-3 relative z-10'>
                <div className='text-pink-300 font-bold tracking-wider text-[9px] sm:text-xs uppercase mb-0.5 truncate'>
                  {t('gameLayout.max', 'rhythmGame')}
                </div>
                <div className='text-white font-bold text-sm sm:text-xl lg:text-2xl leading-none drop-shadow-[0_0_8px_rgba(236,72,153,0.5)]'>
                  {maxCombo}x
                </div>
              </div>
            </div>

            {/* ACCURACY */}
            <div className='relative text-center overflow-hidden rounded-lg sm:rounded-xl bg-gradient-to-br from-green-900/30 to-green-800/10 border-t border-green-400/30 min-w-0'>
              <div className='absolute -top-2 -left-2 w-10 h-10 sm:w-16 sm:h-16 bg-green-500/10 rounded-full blur-xl' />
              <div className='px-1.5 py-1.5 sm:px-3 sm:py-3 relative z-10'>
                <div className='text-green-300 font-bold tracking-wider text-[9px] sm:text-xs uppercase mb-0.5 truncate'>
                  {t('gameLayout.acc', 'rhythmGame')}
                </div>
                <div className='text-white font-bold text-sm sm:text-xl lg:text-2xl leading-none drop-shadow-[0_0_8px_rgba(74,222,128,0.5)] truncate'>
                  {accuracy.toFixed(1)}%
                </div>
              </div>
            </div>
          </div>

          {/* Health Bar - Only show in Life Mode */}
          {gameMode === 'life' && (
            <div className='mt-2 sm:mt-3 px-1 sm:px-2'>
              <HealthBar
                healthState={healthState}
                isVisible={true}
                showPercentage={true}
                compact={false}
              />
            </div>
          )}
        </div>

        {isMobile ? (
          <div className='flex-1 min-h-0 relative m-2 sm:m-3 md:m-4 flex flex-col'>
            <div className='absolute inset-0 w-full min-h-0 overflow-hidden shadow-lg bg-black/35 backdrop-blur-sm rounded-lg border border-white/10'>
              <GameCanvas
                gameState={gameState}
                musicPlayer={musicPlayer}
                isPlaying={state === 'playing'}
                isMobile={isMobile}
                combo={combo}
                performanceMode={performanceMode}
                artworkUrl={artworkUrl}
                onHit={handleHitWithHealth}
              />
            </div>
          </div>
        ) : (
          <div className='flex-1 min-h-0 flex items-center justify-center p-2 sm:p-4'>
            <div className='w-full max-w-[min(80vw,1024px)] h-full min-h-0 relative rounded-lg overflow-hidden shadow-lg bg-black/35 backdrop-blur-sm border border-white/10'>
              <GameCanvas
                gameState={gameState}
                musicPlayer={musicPlayer}
                isPlaying={state === 'playing'}
                isMobile={isMobile}
                combo={combo}
                performanceMode={performanceMode}
                artworkUrl={artworkUrl}
                onHit={handleHitWithHealth}
              />
            </div>
          </div>
        )}

        <div className='shrink-0 px-2 py-2 sm:py-3 bg-gradient-to-r from-black/70 via-purple-900/20 to-black/70 backdrop-blur-xl border-t border-purple-500/30 shadow-inner'>
          <div className='flex flex-wrap justify-center items-center gap-2 sm:gap-3 max-w-2xl sm:max-w-xl mx-auto'>
            <Button
              onClick={togglePause}
              className='flex-1 min-w-[72px] sm:min-w-0 bg-gradient-to-br from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 border-0 rounded-lg sm:rounded-xl h-11 sm:h-14 shadow-lg hover:shadow-purple-700/30 transition-all hover:scale-[1.02] active:scale-[0.98]'
              disabled={!['playing', 'paused'].includes(state)}
            >
              <div className='flex items-center justify-center gap-1.5 sm:gap-2'>
                {state === 'playing' ? (
                  <Pause className='h-5 w-5 sm:h-6 sm:w-6 shrink-0' />
                ) : (
                  <Play className='h-5 w-5 sm:h-6 sm:w-6 shrink-0 ml-0.5' />
                )}
                <span className='hidden sm:inline font-medium text-sm'>
                  {state === 'playing'
                    ? t('gameLayout.pause', 'rhythmGame')
                    : t('gameLayout.play', 'rhythmGame')}
                </span>
              </div>
            </Button>
            <Button
              onClick={handleRestart}
              className='flex-1 min-w-[72px] sm:min-w-0 bg-gradient-to-br from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 border-0 rounded-lg sm:rounded-xl h-11 sm:h-14 shadow-lg hover:shadow-blue-700/30 transition-all hover:scale-[1.02] active:scale-[0.98]'
            >
              <div className='flex items-center justify-center gap-1.5 sm:gap-2'>
                <RotateCcw className='h-5 w-5 sm:h-6 sm:w-6 shrink-0' />
                <span className='hidden sm:inline font-medium text-sm'>
                  {t('gameLayout.restart', 'rhythmGame')}
                </span>
              </div>
            </Button>
            <Button
              onClick={handleBackToSongs}
              className='flex-1 min-w-[72px] sm:min-w-0 bg-gradient-to-br from-indigo-600 to-blue-700 hover:from-indigo-700 hover:to-blue-800 border-0 rounded-lg sm:rounded-xl h-11 sm:h-14 shadow-lg hover:shadow-indigo-700/30 transition-all hover:scale-[1.02] active:scale-[0.98]'
            >
              <div className='flex items-center justify-center gap-1.5 sm:gap-2'>
                <Music className='h-5 w-5 sm:h-6 sm:w-6 shrink-0' />
                <span className='hidden sm:inline font-medium text-sm'>
                  {t('gameLayout.music', 'rhythmGame')}
                </span>
              </div>
            </Button>
            {isMobile ? (
              <CompactGameModeSelector
                selectedMode={gameMode}
                onModeChange={onGameModeChange}
                disabled={state === 'playing'}
              />
            ) : (
              <GameModeSelector
                selectedMode={gameMode}
                onModeChange={onGameModeChange}
                disabled={state === 'playing'}
              />
            )}
            {/* <Button
              onClick={() => setPerformanceMode(!performanceMode)}
              className='flex-1 bg-gradient-to-br from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 border-0 rounded-xl h-14 shadow-lg hover:shadow-amber-700/30 transition-all hover:scale-105'
              title={
                performanceMode
                  ? t('gameLayout.performanceModeOn', 'rhythmGame')
                  : t('gameLayout.performanceModeOff', 'rhythmGame')
              }
            >
              <div className='flex items-center justify-center gap-2'>
                {performanceMode ? (
                  <>
                    <ZapOff className='h-6 w-6' />
                    <span className='hidden sm:inline font-medium'>
                      {t('gameLayout.quality', 'rhythmGame')}
                    </span>
                  </>
                ) : (
                  <>
                    <Zap className='h-6 w-6' />
                    <span className='hidden sm:inline font-medium'>
                      {t('gameLayout.performance', 'rhythmGame')}
                    </span>
                  </>
                )}
              </div>
            </Button> */}
          </div>
        </div>
      </div>

      {/* Game Over Modal */}
      <GameOverModal
        isVisible={showGameOverModal}
        score={score}
        maxCombo={maxCombo}
        accuracy={accuracy}
        onRestart={handleGameOverRestart}
        onQuit={handleGameOverQuit}
      />
    </div>
  );
}
