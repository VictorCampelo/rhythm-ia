'use client';

import GameCanvas from '@/(pages)/game/components/GameCanvas';
import { GameStatus } from '@/(pages)/game/hooks/use-game-logic';
import { useHealthSystem } from '@/(pages)/game/hooks/use-health-system';
import { GameMode } from '@/(pages)/game/utils/health-system';
import { GameState } from '@/lib/processing/game-processing/game-state';
import { MusicPlayer } from '@/lib/utils/music-player';
import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import { Home, Pause, Play, RotateCcw } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { FloatingElements } from '../../experimental/components/FloatingElements';
import { ExperimentalGameOverScreen } from './ExperimentalGameOverScreen';
import { ExperimentalPauseScreen } from './ExperimentalPauseScreen';
import { ExperimentalResultsScreen } from './ExperimentalResultsScreen';

interface ExperimentalGameLayoutProps {
  gameState: GameState | null;
  musicPlayer: MusicPlayer | null;
  state: GameStatus;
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
  songTitle?: string;
  songArtist?: string;
}

export function ExperimentalGameLayout({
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
  songTitle,
  songArtist,
}: ExperimentalGameLayoutProps) {
  const { t } = useIntl();
  const router = useRouter();
  const [showGameOverModal, setShowGameOverModal] = useState(false);
  const [showPauseScreen, setShowPauseScreen] = useState(false);

  // Health system integration
  const {
    healthState,
    processHit,
    reset: resetHealth,
    isInDangerZone,
  } = useHealthSystem({
    gameMode,
    onGameOver: () => {
      togglePause();
      setShowGameOverModal(true);
    },
    onHealthChange: state => {
      if (isInDangerZone() && state.consecutiveMisses > 0) {
        console.warn('Danger zone - Multiple misses!');
      }
    },
  });

  // Process hits and update health
  const handleHitWithHealth = useCallback(
    (accuracy: 'perfect' | 'good' | 'ok' | 'miss') => {
      if (gameMode === 'life') {
        processHit(accuracy);
      }
    },
    [processHit, gameMode]
  );

  // Handle pause state
  useEffect(() => {
    if (state === 'paused') {
      setShowPauseScreen(true);
    } else {
      setShowPauseScreen(false);
    }
  }, [state]);

  // Handle game over modal actions
  const handleGameOverRestart = () => {
    setShowGameOverModal(false);
    resetHealth(gameMode);
    handleRestart();
  };

  const handleGameOverQuit = () => {
    setShowGameOverModal(false);
    resetGame();
    router.push('/new-home');
  };

  // Reset health when game mode changes
  useEffect(() => {
    resetHealth(gameMode);
  }, [gameMode, resetHealth]);

  return (
    <div className='relative h-screen w-screen overflow-hidden'>
      {/* Background with Artwork and Animated Overlay */}
      {artworkUrl && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className='absolute inset-0'
        >
          <Image
            src={artworkUrl}
            alt={songTitle || 'Background'}
            fill
            className='object-cover blur-sm'
            priority
          />
          <motion.div
            animate={{
              background: [
                'linear-gradient(to br, rgba(15, 23, 42, 0.3), rgba(15, 23, 42, 0.2), rgba(15, 23, 42, 0.3))',
                'linear-gradient(to br, rgba(15, 23, 42, 0.25), rgba(15, 23, 42, 0.15), rgba(15, 23, 42, 0.25))',
                'linear-gradient(to br, rgba(15, 23, 42, 0.3), rgba(15, 23, 42, 0.2), rgba(15, 23, 42, 0.3))',
              ],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className='absolute inset-0'
          />
        </motion.div>
      )}

      {/* Floating Elements */}
      <FloatingElements />

      {/* Top Stats Bar */}
      <div className='absolute top-0 left-0 right-0 z-20 p-4 md:p-6'>
        <div className='max-w-7xl mx-auto'>
          <div className='grid grid-cols-4 gap-2 md:gap-4'>
            {/* Score */}
            <div className='bg-slate-900/80 backdrop-blur-2xl rounded-xl p-3 md:p-4 border-2 border-purple-500/40 shadow-xl text-center'>
              <div className='text-purple-300 text-xs md:text-sm font-semibold mb-1'>
                {t('gameLayout.score', 'rhythmGame')}
              </div>
              <div className='text-white font-bold text-lg md:text-2xl'>
                {score.toLocaleString()}
              </div>
            </div>

            {/* Combo */}
            <div className='bg-slate-900/80 backdrop-blur-2xl rounded-xl p-3 md:p-4 border-2 border-orange-500/40 shadow-xl text-center'>
              <div className='text-orange-300 text-xs md:text-sm font-semibold mb-1'>
                {t('gameLayout.combo', 'rhythmGame')}
              </div>
              <div className='text-white font-bold text-lg md:text-2xl'>
                {combo}x
              </div>
            </div>

            {/* Max Combo */}
            <div className='bg-slate-900/80 backdrop-blur-2xl rounded-xl p-3 md:p-4 border-2 border-pink-500/40 shadow-xl text-center'>
              <div className='text-pink-300 text-xs md:text-sm font-semibold mb-1'>
                {t('gameLayout.max', 'rhythmGame')}
              </div>
              <div className='text-white font-bold text-lg md:text-2xl'>
                {maxCombo}x
              </div>
            </div>

            {/* Accuracy */}
            <div className='bg-slate-900/80 backdrop-blur-2xl rounded-xl p-3 md:p-4 border-2 border-green-500/40 shadow-xl text-center'>
              <div className='text-green-300 text-xs md:text-sm font-semibold mb-1'>
                {t('gameLayout.acc', 'rhythmGame')}
              </div>
              <div className='text-white font-bold text-lg md:text-2xl'>
                {accuracy.toFixed(1)}%
              </div>
            </div>
          </div>

          {/* Health Bar - Only show in Life Mode */}
          {gameMode === 'life' && (
            <div className='mt-4 bg-slate-900/80 backdrop-blur-2xl rounded-xl p-3 md:p-4 border-2 border-red-500/40 shadow-xl'>
              <div className='flex items-center justify-between mb-2'>
                <span className='text-red-300 text-xs md:text-sm font-semibold flex items-center gap-2'>
                  <div className='w-2 h-2 rounded-full bg-red-400' />
                  Health
                </span>
                <span className='text-white text-xs md:text-sm font-bold'>
                  {Math.round(healthState.currentHealth)}%
                </span>
              </div>
              <div className='relative h-3 bg-slate-700/50 rounded-full overflow-hidden'>
                <div
                  style={{
                    width: `${healthState.currentHealth}%`,
                    backgroundColor:
                      healthState.currentHealth > 60
                        ? '#10b981'
                        : healthState.currentHealth > 30
                          ? '#f59e0b'
                          : '#ef4444',
                  }}
                  className='h-full rounded-full transition-all duration-300'
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Game Canvas - Centered with Animated Border */}
      {gameState && musicPlayer ? (
        <div
          className={`absolute inset-0 flex items-center justify-center z-10 p-4 md:p-6 pb-24 md:pb-32 ${
            gameMode === 'life' ? 'pt-44 md:pt-52' : 'pt-32 md:pt-40'
          }`}
        >
          <div className='w-full h-full max-w-7xl rounded-xl bg-slate-900/60 backdrop-blur-xl border-2 border-white/10 shadow-2xl relative overflow-hidden'>
            {/* Multiple Animated Border Glows */}
            {[0, 1, 2].map((ring, i) => (
              <motion.div
                key={ring}
                animate={{
                  opacity: [0.2, 0.5, 0.2],
                  scale: [1, 1.02, 1],
                }}
                transition={{
                  duration: 2 + i * 0.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: i * 0.3,
                }}
                className='absolute inset-0 rounded-xl border-2 pointer-events-none z-0'
                style={{
                  borderColor:
                    i === 0
                      ? 'rgba(168, 85, 247, 0.3)'
                      : i === 1
                        ? 'rgba(236, 72, 153, 0.2)'
                        : 'rgba(59, 130, 246, 0.2)',
                }}
              />
            ))}
            <div
              className='relative w-full h-full z-10'
              style={{ minHeight: '400px' }}
            >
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
        </div>
      ) : (
        <div className='absolute inset-0 flex items-center justify-center z-10'>
          <div className='text-white text-center'>
            <p className='text-lg mb-2'>Canvas não está pronto</p>
            <p className='text-sm text-slate-400'>
              gameState: {gameState ? '✓' : '✗'} | musicPlayer:{' '}
              {musicPlayer ? '✓' : '✗'} | state: {state}
            </p>
          </div>
        </div>
      )}

      {/* Bottom Controls with Enhanced Animations */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, type: 'spring' }}
        className='absolute bottom-0 left-0 right-0 z-30 p-4 md:p-6'
      >
        <div className='max-w-4xl mx-auto'>
          <div className='flex items-center justify-center gap-3 md:gap-4'>
            <motion.button
              whileHover={{ scale: 1.1, y: -2 }}
              whileTap={{ scale: 0.9 }}
              onClick={togglePause}
              disabled={!['playing', 'paused'].includes(state)}
              className='relative px-6 md:px-8 py-3 md:py-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-xl font-semibold shadow-xl hover:shadow-purple-500/50 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden group'
            >
              <motion.div
                animate={{
                  scale: state === 'playing' ? [1, 1.1, 1] : 1,
                }}
                transition={{
                  duration: 2,
                  repeat: state === 'playing' ? Infinity : 0,
                  ease: 'easeInOut',
                }}
                className='absolute inset-0 bg-gradient-to-r from-purple-400/30 to-pink-400/30'
              />
              <div className='relative z-10 flex items-center gap-2'>
                {state === 'playing' ? (
                  <Pause className='w-5 h-5 md:w-6 md:h-6' />
                ) : (
                  <Play className='w-5 h-5 md:w-6 md:h-6' />
                )}
                <span className='hidden md:inline'>
                  {state === 'playing' ? 'Pause' : 'Play'}
                </span>
              </div>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1, y: -2 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleRestart}
              className='relative px-6 md:px-8 py-3 md:py-4 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white rounded-xl font-semibold shadow-xl hover:shadow-blue-500/50 transition-all flex items-center gap-2 overflow-hidden group'
            >
              <motion.div
                animate={{
                  rotate: [0, 360],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                className='absolute inset-0 bg-gradient-to-r from-blue-400/20 to-cyan-400/20'
              />
              <div className='relative z-10 flex items-center gap-2'>
                <RotateCcw className='w-5 h-5 md:w-6 md:h-6' />
                <span className='hidden md:inline'>Restart</span>
              </div>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1, y: -2 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => router.push('/new-home')}
              className='px-6 md:px-8 py-3 md:py-4 bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800 text-white rounded-xl font-semibold shadow-xl transition-all flex items-center gap-2'
            >
              <Home className='w-5 h-5 md:w-6 md:h-6' />
              <span className='hidden md:inline'>Home</span>
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* Pause Screen */}
      {showPauseScreen && (
        <ExperimentalPauseScreen
          onResume={togglePause}
          onRestart={handleRestart}
          onQuit={() => router.push('/new-home')}
          artworkUrl={artworkUrl}
          songTitle={songTitle}
          songArtist={songArtist}
        />
      )}

      {/* Game Over Modal (when health reaches zero) */}
      {showGameOverModal && (
        <ExperimentalGameOverScreen
          isVisible={showGameOverModal}
          score={score}
          maxCombo={maxCombo}
          accuracy={accuracy}
          onRestart={handleGameOverRestart}
          onQuit={handleGameOverQuit}
          artworkUrl={artworkUrl}
        />
      )}

      {/* Results Screen (when game finishes normally) */}
      {state === 'finished' && (
        <ExperimentalResultsScreen
          isVisible={state === 'finished'}
          score={score}
          maxCombo={maxCombo}
          accuracy={accuracy}
          onRestart={handleRestart}
          onQuit={() => {
            resetGame();
            router.push('/new-home');
          }}
          artworkUrl={artworkUrl}
          songTitle={songTitle}
          songArtist={songArtist}
        />
      )}
    </div>
  );
}
