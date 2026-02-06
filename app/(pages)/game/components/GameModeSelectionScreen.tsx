'use client';

import { useIntl } from '@/providers/IntlProvider';
import { ArrowRight, Heart, Music, Play } from 'lucide-react';
import { useState } from 'react';
import { GameMode } from '../utils/health-system';

interface GameModeSelectionScreenProps {
  onModeSelected: (mode: GameMode) => void;
  artworkUrl?: string | null;
}

export default function GameModeSelectionScreen({
  onModeSelected,
  artworkUrl,
}: GameModeSelectionScreenProps) {
  const { t } = useIntl();
  const [selectedMode, setSelectedMode] = useState<GameMode>('free');

  const gameModes = [
    {
      id: 'free' as GameMode,
      name: t('gameModeSelection.freeMode', 'rhythmGame'),
      description: t('gameModeSelection.freeModeDescription', 'rhythmGame'),
      icon: Music,
      color: 'from-blue-500 to-cyan-500',
      borderColor: 'border-blue-400',
      features: [
        t('gameModeSelection.noHealthSystem', 'rhythmGame'),
        t('gameModeSelection.playIndefinitely', 'rhythmGame'),
        t('gameModeSelection.perfectForPractice', 'rhythmGame'),
        t('gameModeSelection.relaxedGameplay', 'rhythmGame'),
      ],
    },
    {
      id: 'life' as GameMode,
      name: t('gameModeSelection.lifeMode', 'rhythmGame'),
      description: t('gameModeSelection.lifeModeDescription', 'rhythmGame'),
      icon: Heart,
      color: 'from-red-500 to-pink-500',
      borderColor: 'border-red-400',
      features: [
        t('gameModeSelection.healthSystem', 'rhythmGame'),
        t('gameModeSelection.gameOverChallenge', 'rhythmGame'),
        t('gameModeSelection.strategicGameplay', 'rhythmGame'),
        t('gameModeSelection.highScorePressure', 'rhythmGame'),
      ],
    },
  ];

  const handleStartGame = () => {
    onModeSelected(selectedMode);
  };

  const backgroundStyle = artworkUrl
    ? {
        backgroundImage: `url(${artworkUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundColor: '#000',
      }
    : {
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      };

  return (
    <div className='h-full flex items-center justify-center relative overflow-hidden'>
      {/* Background */}
      <div className='absolute inset-0 opacity-30' style={backgroundStyle} />
      <div className='absolute inset-0 bg-black/50' />

      {/* Content */}
      <div className='relative z-10 w-full max-w-4xl mx-auto px-3 sm:px-6 py-6 sm:py-8 overflow-y-auto max-h-[90dvh]'>
        <div className='text-center mb-4 sm:mb-8'>
          <h1 className='text-2xl sm:text-4xl lg:text-5xl font-bold text-white mb-2 sm:mb-4'>
            {t('gameModeSelection.chooseYourMode', 'rhythmGame')}
          </h1>
          <p className='text-sm sm:text-lg lg:text-xl text-gray-300'>
            {t('gameModeSelection.selectHowYouWantToPlay', 'rhythmGame')}
          </p>
        </div>

        {/* Mode Selection */}
        <div className='grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-6 mb-4 sm:mb-8'>
          {gameModes.map(mode => (
            <button
              key={mode.id}
              onClick={() => setSelectedMode(mode.id)}
              className={`
                relative p-4 sm:p-6 rounded-xl sm:rounded-2xl border-2 transition-all duration-300
                ${
                  selectedMode === mode.id
                    ? `${mode.borderColor} bg-white/10 scale-[1.02] sm:scale-105 shadow-xl sm:shadow-2xl`
                    : 'border-gray-600 bg-gray-800/50 hover:border-gray-500'
                }
                backdrop-blur-sm
              `}
            >
              {/* Mode Header */}
              <div className='flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4'>
                <div
                  className={`p-2.5 sm:p-3 rounded-lg sm:rounded-xl bg-gradient-to-br ${mode.color} flex-shrink-0`}
                >
                  <mode.icon className='w-5 h-5 sm:w-8 sm:h-8 text-white' />
                </div>
                <div className='text-left flex-1 min-w-0'>
                  <h3 className='text-lg sm:text-2xl font-bold text-white truncate'>
                    {mode.name}
                  </h3>
                  <p className='text-gray-300 text-xs sm:text-sm line-clamp-2'>
                    {mode.description}
                  </p>
                </div>
              </div>

              {/* Features - Hidden on very small screens, shown condensed on mobile */}
              <div className='hidden sm:block space-y-1.5 sm:space-y-2'>
                {mode.features.map((feature, index) => (
                  <div
                    key={index}
                    className='flex items-center gap-2 text-gray-300 text-xs sm:text-sm'
                  >
                    <div
                      className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-gradient-to-r ${mode.color} flex-shrink-0`}
                    />
                    <span className='line-clamp-1'>{feature}</span>
                  </div>
                ))}
              </div>

              {/* Mobile: Show only 2 features */}
              <div className='sm:hidden space-y-1.5'>
                {mode.features.slice(0, 2).map((feature, index) => (
                  <div
                    key={index}
                    className='flex items-center gap-2 text-gray-300 text-xs'
                  >
                    <div
                      className={`w-1.5 h-1.5 rounded-full bg-gradient-to-r ${mode.color} flex-shrink-0`}
                    />
                    <span className='line-clamp-1'>{feature}</span>
                  </div>
                ))}
              </div>

              {/* Selected Indicator */}
              {selectedMode === mode.id && (
                <div className='absolute top-2 right-2 sm:top-4 sm:right-4'>
                  <div
                    className={`w-4 h-4 sm:w-6 sm:h-6 rounded-full bg-gradient-to-r ${mode.color} animate-pulse`}
                  />
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Start Button */}
        <div className='text-center'>
          <button
            onClick={handleStartGame}
            className={`
              inline-flex items-center justify-center gap-2 sm:gap-3 px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl
              bg-gradient-to-r from-green-500 to-emerald-500
              hover:from-green-600 hover:to-emerald-600
              text-white font-bold text-base sm:text-lg
              transition-all duration-300 transform hover:scale-105
              shadow-xl sm:shadow-2xl hover:shadow-green-500/30
              w-full sm:w-auto
            `}
          >
            <Play className='w-5 h-5 sm:w-6 sm:h-6' />
            {t('gameModeSelection.startGame', 'rhythmGame')}
            <ArrowRight className='w-5 h-5 sm:w-6 sm:h-6' />
          </button>
        </div>

        {/* Quick Tips - Hidden on very small screens */}
        <div className='mt-4 sm:mt-8 text-center hidden sm:block'>
          <div className='inline-flex items-center gap-2 px-4 py-2 bg-gray-800/50 rounded-full backdrop-blur-sm'>
            <div className='w-2 h-2 rounded-full bg-yellow-400 animate-pulse' />
            <span className='text-gray-300 text-xs sm:text-sm'>
              {t('gameModeSelection.tipChangeModes', 'rhythmGame')}
            </span>
          </div>
        </div>
      </div>

      {/* Animated Background Elements - Hidden on mobile for performance */}
      <div className='absolute inset-0 pointer-events-none hidden sm:block'>
        <div className='absolute top-1/4 left-1/4 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl animate-pulse' />
        <div className='absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000' />
      </div>
    </div>
  );
}

// Compact version for mobile/small screens
export function CompactGameModeSelection({
  onModeSelected,
}: Pick<GameModeSelectionScreenProps, 'onModeSelected'>) {
  const { t } = useIntl();
  const [selectedMode, setSelectedMode] = useState<GameMode>('free');

  const handleStartGame = () => {
    onModeSelected(selectedMode);
  };

  return (
    <div className='h-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-slate-900 to-gray-900'>
      <h2 className='text-2xl font-bold text-white mb-6'>
        {t('gameModeSelection.chooseMode', 'rhythmGame')}
      </h2>

      <div className='w-full max-w-sm space-y-3 mb-6'>
        <button
          onClick={() => setSelectedMode('free')}
          className={`
            w-full p-3 rounded-lg border transition-all
            ${
              selectedMode === 'free'
                ? 'border-blue-400 bg-blue-500/20'
                : 'border-gray-600 bg-gray-800'
            }
          `}
        >
          <div className='flex items-center gap-2'>
            <Music className='w-5 h-5 text-blue-400' />
            <div className='text-left'>
              <div className='font-medium text-white text-sm'>
                {t('gameModeSelection.freeMode', 'rhythmGame')}
              </div>
              <div className='text-xs text-gray-400'>
                {t('gameModeSelection.noGameOver', 'rhythmGame')}
              </div>
            </div>
          </div>
        </button>

        <button
          onClick={() => setSelectedMode('life')}
          className={`
            w-full p-3 rounded-lg border transition-all
            ${
              selectedMode === 'life'
                ? 'border-red-400 bg-red-500/20'
                : 'border-gray-600 bg-gray-800'
            }
          `}
        >
          <div className='flex items-center gap-2'>
            <Heart className='w-5 h-5 text-red-400' />
            <div className='text-left'>
              <div className='font-medium text-white text-sm'>
                {t('gameModeSelection.lifeMode', 'rhythmGame')}
              </div>
              <div className='text-xs text-gray-400'>
                {t('gameModeSelection.healthSystem', 'rhythmGame')}
              </div>
            </div>
          </div>
        </button>
      </div>

      <button
        onClick={handleStartGame}
        className='w-full py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-xl transition-colors'
      >
        {t('gameModeSelection.startGame', 'rhythmGame')}
      </button>
    </div>
  );
}
