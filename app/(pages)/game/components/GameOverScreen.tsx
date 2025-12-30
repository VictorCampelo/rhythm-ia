'use client';

import { useState } from 'react';
import { Heart, RotateCcw, Home, Trophy } from 'lucide-react';
import { GameMode } from '../utils/health-system';
import { useIntl } from '@/providers/IntlProvider';

interface GameOverScreenProps {
  isVisible: boolean;
  gameMode: GameMode;
  score: number;
  maxCombo: number;
  accuracy: number;
  onRestart: () => void;
  onQuit: () => void;
}

export default function GameOverScreen({
  isVisible,
  gameMode,
  score,
  maxCombo,
  accuracy,
  onRestart,
  onQuit,
}: GameOverScreenProps) {
  const { t } = useIntl();
  const [isAnimating, setIsAnimating] = useState(false);

  if (!isVisible) return null;

  const handleRestart = () => {
    setIsAnimating(true);
    setTimeout(() => {
      onRestart();
      setIsAnimating(false);
    }, 300);
  };

  const handleQuit = () => {
    setIsAnimating(true);
    setTimeout(() => {
      onQuit();
      setIsAnimating(false);
    }, 300);
  };

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm'>
      <div
        className={`
        bg-gray-900 rounded-2xl p-8 max-w-md w-full mx-4
        border-2 border-red-500 shadow-2xl
        transform transition-all duration-300
        ${isAnimating ? 'scale-95 opacity-0' : 'scale-100 opacity-100'}
      `}
      >
        {/* Game Over Header */}
        <div className='text-center mb-6'>
          <div className='flex justify-center mb-4'>
            <div className='p-4 bg-red-500/20 rounded-full border-2 border-red-500'>
              <Heart className='w-12 h-12 text-red-500' />
            </div>
          </div>
          <h1 className='text-4xl font-bold text-red-500 mb-2'>
            {t('gameOverScreen.title', 'rhythmGame')}
          </h1>
          <p className='text-gray-400'>
            {gameMode === 'life'
              ? t('gameOverScreen.healthDepleted', 'rhythmGame')
              : t('gameOverScreen.gameEnded', 'rhythmGame')}
          </p>
        </div>

        {/* Final Stats */}
        <div className='bg-gray-800 rounded-lg p-4 mb-6'>
          <h2 className='text-lg font-semibold text-white mb-3 flex items-center gap-2'>
            <Trophy className='w-5 h-5 text-yellow-400' />
            {t('gameOverScreen.finalStats', 'rhythmGame')}
          </h2>
          <div className='grid grid-cols-3 gap-4 text-center'>
            <div>
              <div className='text-2xl font-bold text-white'>
                {score.toLocaleString()}
              </div>
              <div className='text-xs text-gray-400'>
                {t('gameOverScreen.score', 'rhythmGame')}
              </div>
            </div>
            <div>
              <div className='text-2xl font-bold text-blue-400'>{maxCombo}</div>
              <div className='text-xs text-gray-400'>
                {t('gameOverScreen.maxCombo', 'rhythmGame')}
              </div>
            </div>
            <div>
              <div className='text-2xl font-bold text-green-400'>
                {accuracy.toFixed(1)}%
              </div>
              <div className='text-xs text-gray-400'>
                {t('gameOverScreen.accuracy', 'rhythmGame')}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className='flex gap-3'>
          <button
            onClick={handleRestart}
            className='
              flex-1 flex items-center justify-center gap-2 px-4 py-3
              bg-red-500 hover:bg-red-600 text-white font-semibold
              rounded-lg transition-all duration-200 hover:scale-105
              active:scale-95
            '
          >
            <RotateCcw className='w-5 h-5' />
            {t('gameOverScreen.tryAgain', 'rhythmGame')}
          </button>
          <button
            onClick={handleQuit}
            className='
              flex-1 flex items-center justify-center gap-2 px-4 py-3
              bg-gray-700 hover:bg-gray-600 text-white font-semibold
              rounded-lg transition-all duration-200 hover:scale-105
              active:scale-95
            '
          >
            <Home className='w-5 h-5' />
            {t('gameOverScreen.quit', 'rhythmGame')}
          </button>
        </div>

        {/* Mode Info */}
        <div className='mt-4 text-center'>
          <p className='text-xs text-gray-500'>
            {gameMode === 'life'
              ? t('gameOverScreen.tipFreeMode', 'rhythmGame')
              : t('gameOverScreen.challengeLifeMode', 'rhythmGame')}
          </p>
        </div>
      </div>

      {/* Background Animation */}
      <div className='absolute inset-0 pointer-events-none'>
        <div className='absolute inset-0 bg-gradient-to-t from-red-500/10 to-transparent animate-pulse' />
      </div>
    </div>
  );
}

// Compact version for smaller screens
export function CompactGameOverScreen({
  isVisible,
  score,
  maxCombo,
  accuracy,
  onRestart,
  onQuit,
}: Omit<GameOverScreenProps, 'gameMode'>) {
  const { t } = useIntl();

  if (!isVisible) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm'>
      <div className='bg-gray-900 rounded-xl p-6 max-w-sm w-full mx-4 border border-red-500'>
        <div className='text-center mb-4'>
          <Heart className='w-10 h-10 text-red-500 mx-auto mb-2' />
          <h2 className='text-2xl font-bold text-red-500'>
            {t('gameOverScreen.title', 'rhythmGame')}
          </h2>
        </div>

        <div className='grid grid-cols-3 gap-2 mb-4 text-center'>
          <div className='bg-gray-800 rounded p-2'>
            <div className='text-lg font-bold text-white'>
              {score.toLocaleString()}
            </div>
            <div className='text-xs text-gray-400'>
              {t('gameOverScreen.score', 'rhythmGame')}
            </div>
          </div>
          <div className='bg-gray-800 rounded p-2'>
            <div className='text-lg font-bold text-blue-400'>{maxCombo}</div>
            <div className='text-xs text-gray-400'>
              {t('gameOverScreen.maxCombo', 'rhythmGame')}
            </div>
          </div>
          <div className='bg-gray-800 rounded p-2'>
            <div className='text-lg font-bold text-green-400'>
              {accuracy.toFixed(1)}%
            </div>
            <div className='text-xs text-gray-400'>
              {t('gameOverScreen.accuracy', 'rhythmGame')}
            </div>
          </div>
        </div>

        <div className='flex gap-2'>
          <button
            onClick={onRestart}
            className='flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-3 rounded-lg transition-colors'
          >
            {t('gameOverScreen.retry', 'rhythmGame')}
          </button>
          <button
            onClick={onQuit}
            className='flex-1 bg-gray-700 hover:bg-gray-600 text-white font-semibold py-2 px-3 rounded-lg transition-colors'
          >
            {t('gameOverScreen.quit', 'rhythmGame')}
          </button>
        </div>
      </div>
    </div>
  );
}
