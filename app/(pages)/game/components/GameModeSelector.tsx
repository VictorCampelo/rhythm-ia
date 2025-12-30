'use client';

import { useState } from 'react';
import { GameMode } from '../utils/health-system';
import { Heart, Zap, Music } from 'lucide-react';

interface GameModeSelectorProps {
  selectedMode: GameMode;
  onModeChange: (mode: GameMode) => void;
  disabled?: boolean;
}

export default function GameModeSelector({
  selectedMode,
  onModeChange,
  disabled = false,
}: GameModeSelectorProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const gameModes = [
    {
      id: 'free' as GameMode,
      name: 'Free Mode',
      description: 'Play without limits - no game over',
      icon: Music,
      color: 'bg-blue-500',
      borderColor: 'border-blue-400',
      textColor: 'text-blue-400',
    },
    {
      id: 'life' as GameMode,
      name: 'Life Mode',
      description: 'Guitar Hero style - manage your health bar',
      icon: Heart,
      color: 'bg-red-500',
      borderColor: 'border-red-400',
      textColor: 'text-red-400',
    },
  ];

  const selectedModeConfig = gameModes.find(mode => mode.id === selectedMode);

  return (
    <div className='relative'>
      {/* Current Mode Display */}
      <button
        onClick={() => !disabled && setIsExpanded(!isExpanded)}
        disabled={disabled}
        className={`
          flex items-center gap-3 px-4 py-3 rounded-lg border-2 transition-all
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:scale-105'}
          ${selectedModeConfig?.borderColor || 'border-gray-400'}
          bg-gray-800/50 backdrop-blur-sm
        `}
      >
        {selectedModeConfig && (
          <>
            <div
              className={`p-2 rounded-lg ${selectedModeConfig.color} bg-opacity-20`}
            >
              <selectedModeConfig.icon
                className={`w-4 h-4 ${selectedModeConfig.textColor}`}
              />
            </div>
            <div className='font-medium text-white text-sm'>
              {selectedModeConfig.name}
            </div>
            <Zap
              className={`w-3 h-3 ${selectedModeConfig.textColor} ${isExpanded ? 'rotate-180' : ''} transition-transform`}
            />
          </>
        )}
      </button>

      {/* Mode Selection Dropdown */}
      {isExpanded && (
        <div className='absolute top-full left-0 right-0 mt-2 z-50'>
          <div className='bg-gray-900 border border-gray-700 rounded-lg shadow-2xl overflow-hidden'>
            {gameModes.map(mode => (
              <button
                key={mode.id}
                onClick={() => {
                  onModeChange(mode.id);
                  setIsExpanded(false);
                }}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 transition-all
                  hover:bg-gray-800 border-b border-gray-700 last:border-b-0
                  ${selectedMode === mode.id ? 'bg-gray-800' : ''}
                `}
              >
                <div className={`p-2 rounded-lg ${mode.color} bg-opacity-20`}>
                  <mode.icon className={`w-4 h-4 ${mode.textColor}`} />
                </div>
                <div className='font-medium text-white text-sm'>
                  {mode.name}
                </div>
                {selectedMode === mode.id && (
                  <div className={`w-2 h-2 rounded-full ${mode.color}`} />
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Overlay to close dropdown */}
      {isExpanded && (
        <div
          className='fixed inset-0 z-40'
          onClick={() => setIsExpanded(false)}
        />
      )}
    </div>
  );
}

// Compact version for UI with limited space
export function CompactGameModeSelector({
  selectedMode,
  onModeChange,
  disabled = false,
}: GameModeSelectorProps) {
  const gameModes = [
    {
      id: 'free' as GameMode,
      icon: Music,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/20',
      borderColor: 'border-blue-400',
    },
    {
      id: 'life' as GameMode,
      icon: Heart,
      color: 'text-red-400',
      bgColor: 'bg-red-500/20',
      borderColor: 'border-red-400',
    },
  ];

  return (
    <div className='flex gap-2'>
      {gameModes.map(mode => (
        <button
          key={mode.id}
          onClick={() => !disabled && onModeChange(mode.id)}
          disabled={disabled}
          className={`
            p-2 rounded-lg border-2 transition-all
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:scale-110'}
            ${selectedMode === mode.id ? mode.borderColor : 'border-gray-600'}
            ${selectedMode === mode.id ? mode.bgColor : 'bg-gray-800/50'}
          `}
          title={
            mode.id === 'free'
              ? 'Free Mode - No game over'
              : 'Life Mode - Health system'
          }
        >
          <mode.icon
            className={`w-5 h-5 ${selectedMode === mode.id ? mode.color : 'text-gray-400'}`}
          />
        </button>
      ))}
    </div>
  );
}
