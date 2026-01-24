'use client';

import { useState } from 'react';
import { GameMode } from '@/(pages)/game/utils/health-system';
import { Heart, Music, Play, ArrowRight, Sparkles } from 'lucide-react';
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
      borderColor: 'border-blue-400/60',
      bgColor: 'bg-blue-500/10',
      glowColor: 'shadow-blue-500/50',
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
      borderColor: 'border-red-400/60',
      bgColor: 'bg-red-500/10',
      glowColor: 'shadow-red-500/50',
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

  const selectedModeConfig = gameModes.find(mode => mode.id === selectedMode);

  return (
    <div className='relative h-screen w-screen overflow-hidden bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900'>
      {/* Background with Artwork */}
      {artworkUrl && (
        <div className='absolute inset-0'>
          <Image
            src={artworkUrl}
            alt={songTitle || 'Background'}
            fill
            className='object-cover blur-2xl opacity-20 scale-110'
            priority
          />
          <div className='absolute inset-0 bg-gradient-to-br from-slate-900/60 via-slate-900/40 to-slate-900/60' />
        </div>
      )}

      {/* Floating Elements */}
      <FloatingElements />

      {/* Main Content */}
      <div className='relative z-10 h-full flex items-center justify-center p-4 md:p-6'>
        <div className='w-full max-w-6xl'>
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className='text-center mb-8 md:mb-12'
          >
            <motion.h1
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className='text-4xl md:text-6xl font-black text-white mb-4 drop-shadow-2xl bg-gradient-to-r from-white via-blue-200 to-purple-200 bg-clip-text text-transparent'
            >
              {t('gameModeSelection.chooseYourMode', 'rhythmGame')}
            </motion.h1>
            {songTitle && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className='mb-3'
              >
                <p className='text-xl md:text-2xl text-white font-bold mb-1'>
                  {songTitle}
                </p>
                {songArtist && (
                  <p className='text-base md:text-lg text-slate-300'>
                    {songArtist}
                  </p>
                )}
              </motion.div>
            )}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className='text-base md:text-lg text-slate-400'
            >
              {t('gameModeSelection.selectHowYouWantToPlay', 'rhythmGame')}
            </motion.p>
          </motion.div>

          {/* Mode Selection Cards */}
          <div className='grid md:grid-cols-2 gap-6 md:gap-8 mb-8 md:mb-12'>
            {gameModes.map((mode, index) => {
              const isSelected = selectedMode === mode.id;
              return (
                <motion.button
                  key={mode.id}
                  initial={{ opacity: 0, y: 50, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    delay: 0.5 + index * 0.15,
                    duration: 0.5,
                    type: 'spring',
                    stiffness: 100,
                  }}
                  onClick={() => setSelectedMode(mode.id)}
                  whileHover={{ scale: 1.02, y: -5 }}
                  whileTap={{ scale: 0.98 }}
                  className={`
                    relative p-6 md:p-8 rounded-2xl border-2 transition-all duration-300 overflow-hidden
                    ${
                      isSelected
                        ? `${mode.borderColor} bg-slate-900/95 backdrop-blur-2xl shadow-2xl ${mode.glowColor}`
                        : 'border-slate-700/30 bg-slate-900/80 backdrop-blur-xl hover:border-slate-600/50 hover:bg-slate-900/90'
                    }
                  `}
                >
                  {/* Animated Background Glow */}
                  {isSelected && (
                    <motion.div
                      animate={{
                        opacity: [0.2, 0.4, 0.2],
                        scale: [1, 1.05, 1],
                      }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className={`absolute inset-0 bg-gradient-to-br ${mode.color} opacity-20`}
                    />
                  )}

                  {/* Shimmer Effect */}
                  {isSelected && (
                    <motion.div
                      animate={{
                        x: ['-100%', '100%'],
                      }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: 'linear',
                      }}
                      className='absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent'
                    />
                  )}

                  <div className='relative z-10'>
                    {/* Mode Header */}
                    <div className='flex items-center gap-4 mb-6'>
                      <motion.div
                        animate={
                          isSelected
                            ? {
                                rotate: [0, 10, -10, 0],
                                scale: [1, 1.1, 1],
                              }
                            : {}
                        }
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                        className={`p-4 rounded-xl bg-gradient-to-br ${mode.color} shadow-xl`}
                      >
                        <mode.icon className='w-7 h-7 md:w-8 md:h-8 text-white' />
                      </motion.div>
                      <div className='text-left flex-1'>
                        <h3 className='text-2xl md:text-3xl font-black text-white mb-2'>
                          {mode.name}
                        </h3>
                        <p className='text-sm md:text-base text-slate-300 leading-relaxed'>
                          {mode.description}
                        </p>
                      </div>
                    </div>

                    {/* Features */}
                    <div className='space-y-3'>
                      {mode.features.map((feature, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            delay: 0.6 + index * 0.15 + idx * 0.05,
                          }}
                          className='flex items-center gap-3 text-slate-200 text-sm md:text-base'
                        >
                          <motion.div
                            animate={
                              isSelected
                                ? {
                                    scale: [1, 1.2, 1],
                                  }
                                : {}
                            }
                            transition={{
                              duration: 1.5,
                              repeat: Infinity,
                              ease: 'easeInOut',
                            }}
                            className={`w-2 h-2 rounded-full bg-gradient-to-r ${mode.color} flex-shrink-0`}
                          />
                          <span className='font-medium'>{feature}</span>
                        </motion.div>
                      ))}
                    </div>

                    {/* Selected Indicator */}
                    {isSelected && (
                      <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: 'spring', stiffness: 200 }}
                        className='absolute top-4 right-4'
                      >
                        <motion.div
                          animate={{
                            scale: [1, 1.2, 1],
                            rotate: [0, 360],
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: 'easeInOut',
                          }}
                          className={`w-8 h-8 rounded-full bg-gradient-to-r ${mode.color} shadow-lg flex items-center justify-center`}
                        >
                          <Sparkles className='w-4 h-4 text-white' />
                        </motion.div>
                      </motion.div>
                    )}
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Start Button */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.5 }}
            className='text-center'
          >
            <motion.button
              onClick={handleStartGame}
              whileHover={{ scale: 1.05, y: -3 }}
              whileTap={{ scale: 0.95 }}
              disabled={!selectedModeConfig}
              className={`
                relative inline-flex items-center gap-3 px-10 py-5 rounded-xl
                bg-gradient-to-r ${selectedModeConfig?.color || 'from-green-500 to-emerald-500'}
                hover:opacity-90
                text-white font-black text-lg md:text-xl
                transition-all duration-300
                shadow-2xl hover:shadow-green-500/50
                border-2 border-white/20
                disabled:opacity-50 disabled:cursor-not-allowed
                overflow-hidden group
              `}
            >
              {/* Shimmer Effect */}
              <motion.div
                animate={{
                  x: ['-100%', '100%'],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                className='absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent'
              />

              <motion.div
                animate={{
                  rotate: [0, 360],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                className='relative z-10'
              >
                <Play className='w-6 h-6 md:w-7 md:h-7' />
              </motion.div>
              <span className='relative z-10'>
                {t('gameModeSelection.startGame', 'rhythmGame')}
              </span>
              <motion.div
                animate={{
                  x: [0, 5, 0],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className='relative z-10'
              >
                <ArrowRight className='w-6 h-6 md:w-7 md:h-7' />
              </motion.div>
            </motion.button>
          </motion.div>

          {/* Quick Tips */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className='mt-8 text-center'
          >
            <motion.div
              animate={{
                scale: [1, 1.02, 1],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className='inline-flex items-center gap-2 px-5 py-3 bg-slate-900/80 backdrop-blur-xl rounded-full border border-slate-700/50 shadow-lg'
            >
              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [1, 0.7, 1],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className='w-2.5 h-2.5 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 shadow-lg'
              />
              <span className='text-slate-300 text-sm md:text-base font-medium'>
                {t('gameModeSelection.tipChangeModes', 'rhythmGame')}
              </span>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
