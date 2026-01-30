'use client';

import { useEffect, useState } from 'react';

interface GameOverModalProps {
  isVisible: boolean;
  score: number;
  maxCombo: number;
  accuracy: number;
  onRestart: () => void;
  onQuit: () => void;
}

export default function GameOverModal({
  isVisible,
  score,
  maxCombo,
  accuracy,
  onRestart,
  onQuit,
}: GameOverModalProps) {
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (isVisible) {
      // Small delay to ensure smooth transition
      const timer = setTimeout(() => setShowModal(true), 100);
      return () => clearTimeout(timer);
    } else {
      setShowModal(false);
    }
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6'>
      {/* Backdrop */}
      <div className='absolute inset-0 bg-black/80 backdrop-blur-sm' />

      {/* Modal */}
      <div
        className={`relative bg-gradient-to-br from-slate-900 to-gray-900 border border-red-500/30 rounded-xl sm:rounded-2xl p-5 sm:p-8 max-w-md w-full shadow-2xl transform transition-all duration-300 max-h-[90dvh] overflow-y-auto ${
          showModal ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
      >
        {/* Glow effect */}
        <div className='absolute inset-0 bg-red-500/10 rounded-xl sm:rounded-2xl blur-xl pointer-events-none' />

        {/* Content */}
        <div className='relative z-10 text-center'>
          {/* Game Over Title */}
          <div className='mb-4 sm:mb-6'>
            <h2 className='text-2xl sm:text-3xl font-bold text-red-400 mb-1 sm:mb-2'>
              GAME OVER
            </h2>
            <p className='text-sm sm:text-base text-gray-300'>
              Your health reached zero!
            </p>
          </div>

          {/* Stats */}
          <div className='grid grid-cols-3 gap-2 sm:gap-4 mb-6 sm:mb-8'>
            <div className='bg-purple-900/20 border border-purple-500/30 rounded-lg p-2 sm:p-3 min-w-0'>
              <div className='text-purple-300 text-xs sm:text-sm font-semibold truncate'>
                SCORE
              </div>
              <div className='text-white text-base sm:text-xl font-bold truncate'>
                {score.toLocaleString()}
              </div>
            </div>
            <div className='bg-orange-900/20 border border-orange-500/30 rounded-lg p-2 sm:p-3 min-w-0'>
              <div className='text-orange-300 text-xs sm:text-sm font-semibold truncate'>
                COMBO
              </div>
              <div className='text-white text-base sm:text-xl font-bold'>
                {maxCombo}x
              </div>
            </div>
            <div className='bg-green-900/20 border border-green-500/30 rounded-lg p-2 sm:p-3 min-w-0'>
              <div className='text-green-300 text-xs sm:text-sm font-semibold truncate'>
                ACC
              </div>
              <div className='text-white text-base sm:text-xl font-bold truncate'>
                {accuracy.toFixed(1)}%
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className='flex flex-col sm:flex-row gap-2 sm:gap-3'>
            <button
              onClick={onRestart}
              className='flex-1 w-full sm:w-auto bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] shadow-lg'
            >
              Try Again
            </button>
            <button
              onClick={onQuit}
              className='flex-1 w-full sm:w-auto bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] shadow-lg'
            >
              Quit
            </button>
          </div>

          {/* Message */}
          <div className='mt-3 sm:mt-4 text-xs sm:text-sm text-gray-400'>
            Keep practicing to improve your skills!
          </div>
        </div>
      </div>
    </div>
  );
}
