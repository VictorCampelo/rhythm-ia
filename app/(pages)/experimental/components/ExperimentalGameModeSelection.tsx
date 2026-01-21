'use client';

import { useState } from 'react';
import { GameMode } from '@/(pages)/game/utils/health-system';
import { Heart, Music, Play, ArrowRight } from 'lucide-react';
import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { FloatingElements } from './FloatingElements';

interface ExperimentalGameModeSelectionProps {
  onModeSelected: (mode: GameMode) => void;
  artworkUrl?: string | null;
  songTitle?: string;
  songArtist?: string;
}

export function ExperimentalGameModeSelection({
  onModeSelected,
  artworkUrl,
  songTitle,
  songArtist,
}: ExperimentalGameModeSelectionProps) {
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
      bgColor: 'bg-blue-500/20',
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
      bgColor: 'bg-red-500/20',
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

  return (
    <div className='relative h-screen w-screen overflow-hidden'>
      {/* Background with Artwork */}
      {artworkUrl && (
        <div className='absolute inset-0'>
          <Image
            src={artworkUrl}
            alt={songTitle || 'Background'}
            fill
            className='object-cover blur-md scale-110'
            priority
          />
          <div className='absolute inset-0 bg-gradient-to-br from-slate-900/40 via-slate-900/30 to-slate-900/40' />
        </div>
      )}

      {/* Floating Elements */}
      <FloatingElements />

      {/* Main Content */}
      <div className='relative z-10 h-full flex items-center justify-center p-4 md:p-6'>
        <div className='w-full max-w-5xl'>
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className='text-center mb-8'
          >
            <h1 className='text-4xl md:text-5xl font-bold text-white mb-3 drop-shadow-lg'>
              {t('gameModeSelection.chooseYourMode', 'rhythmGame')}
            </h1>
            {songTitle && (
              <p className='text-lg md:text-xl text-slate-300 mb-2'>
                {songTitle} {songArtist && `- ${songArtist}`}
              </p>
            )}
            <p className='text-base md:text-lg text-slate-400'>
              {t('gameModeSelection.selectHowYouWantToPlay', 'rhythmGame')}
            </p>
          </motion.div>

          {/* Mode Selection Cards */}
          <div className='grid md:grid-cols-2 gap-4 md:gap-6 mb-8'>
            {gameModes.map((mode, index) => (
              <motion.button
                key={mode.id}
                initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => setSelectedMode(mode.id)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`
                  relative p-6 md:p-8 rounded-xl border-2 transition-all duration-300
                  ${selectedMode === mode.id
                    ? `${mode.borderColor} bg-slate-900/80 backdrop-blur-2xl scale-105 shadow-2xl`
                    : 'border-slate-700/50 bg-slate-900/60 backdrop-blur-xl hover:border-slate-600 hover:bg-slate-900/70'
                  }
                `}
              >
                {/* Mode Header */}
                <div className='flex items-center gap-4 mb-4'>
                  <div
                    className={`p-3 rounded-xl bg-gradient-to-br ${mode.color} shadow-lg`}
                  >
                    <mode.icon className='w-6 h-6 md:w-8 md:h-8 text-white' />
                  </div>
                  <div className='text-left flex-1'>
                    <h3 className='text-xl md:text-2xl font-bold text-white mb-1'>
                      {mode.name}
                    </h3>
                    <p className='text-sm md:text-base text-slate-300'>
                      {mode.description}
                    </p>
                  </div>
                </div>

                {/* Features */}
                <div className='space-y-2'>
                  {mode.features.map((feature, idx) => (
                    <div
                      key={idx}
                      className='flex items-center gap-2 text-slate-300 text-sm'
                    >
                      <div
                        className={`w-1.5 h-1.5 rounded-full bg-gradient-to-r ${mode.color}`}
                      />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                {/* Selected Indicator */}
                {selectedMode === mode.id && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className='absolute top-4 right-4'
                  >
                    <div
                      className={`w-6 h-6 rounded-full bg-gradient-to-r ${mode.color} shadow-lg`}
                    />
                  </motion.div>
                )}
              </motion.button>
            ))}
          </div>

          {/* Start Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className='text-center'
          >
            <motion.button
              onClick={handleStartGame}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`
                inline-flex items-center gap-3 px-8 py-4 rounded-xl
                bg-gradient-to-r from-green-500 to-emerald-500
                hover:from-green-600 hover:to-emerald-600
                text-white font-bold text-lg
                transition-all duration-300
                shadow-2xl hover:shadow-green-500/50
                border-2 border-white/20
              `}
            >
              <Play className='w-6 h-6' />
              {t('gameModeSelection.startGame', 'rhythmGame')}
              <ArrowRight className='w-6 h-6' />
            </motion.button>
          </motion.div>

          {/* Quick Tips */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className='mt-6 text-center'
          >
            <div className='inline-flex items-center gap-2 px-4 py-2 bg-slate-900/60 backdrop-blur-xl rounded-full border border-slate-700/50'>
              <div className='w-2 h-2 rounded-full bg-yellow-400 animate-pulse' />
              <span className='text-slate-300 text-sm'>
                {t('gameModeSelection.tipChangeModes', 'rhythmGame')}
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
