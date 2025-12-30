'use client';

import { useEffect, useState, useRef } from 'react';
import { HealthSystemState } from '../utils/health-system';
import { useIntl } from '@/providers/IntlProvider';

interface HealthBarProps {
  healthState: HealthSystemState;
  isVisible?: boolean;
  showPercentage?: boolean;
  compact?: boolean;
}

export default function HealthBar({
  healthState,
  isVisible = true,
  showPercentage = true,
  compact = false,
}: HealthBarProps) {
  const { t } = useIntl();
  const [animatedHealth, setAnimatedHealth] = useState(
    healthState.currentHealth
  );
  const [pulseAnimation, setPulseAnimation] = useState(false);
  const [isDangerPulse, setIsDangerPulse] = useState(false);
  const animationRef = useRef<number | null>(null);

  // Smoothly animate health changes with requestAnimationFrame
  useEffect(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    // Animate health changes with smooth transition
    const startHealth = animatedHealth;
    const targetHealth = healthState.currentHealth;
    const startTime = performance.now();
    const duration = 200; // Animation duration in ms

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Use ease-out function for smooth animation
      const easeOut = 1 - Math.pow(1 - progress, 2);
      const currentHealth =
        startHealth + (targetHealth - startHealth) * easeOut;

      setAnimatedHealth(currentHealth);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setAnimatedHealth(targetHealth);
      }
    };

    // Trigger pulse animation on health change
    if (healthState.healthChangeReason) {
      setPulseAnimation(true);
      setTimeout(() => setPulseAnimation(false), 300);
    }

    // Trigger danger pulse when entering danger zone
    const healthPercentage =
      (healthState.currentHealth / healthState.maxHealth) * 100;
    if (healthPercentage < 25) {
      setIsDangerPulse(true);
      setTimeout(() => setIsDangerPulse(false), 1000); // Keep pulsing while in danger
    }

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [healthState.currentHealth, healthState.healthChangeReason]);

  if (!isVisible || healthState.gameMode === 'free') {
    return null;
  }

  const healthPercentage = (animatedHealth / healthState.maxHealth) * 100;
  const isInDanger = healthPercentage < 25;
  const isLow = healthPercentage < 50;

  const getHealthGradient = () => {
    if (healthPercentage > 60) {
      return 'linear-gradient(90deg, #10b981 0%, #34d399 100%)';
    }
    if (healthPercentage > 30) {
      return 'linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%)';
    }
    return 'linear-gradient(90deg, #ef4444 0%, #f87171 100%)';
  };

  if (compact) {
    return (
      <div className='relative w-full h-2 bg-gray-800 rounded-full overflow-hidden'>
        <div
          className={`absolute top-0 left-0 h-full transition-all duration-150 ease-out ${
            pulseAnimation ? 'animate-pulse' : ''
          }`}
          style={{
            width: `${healthPercentage}%`,
            background: getHealthGradient(),
          }}
        />
        {isInDanger && (
          <div
            className={`absolute inset-0 ${isDangerPulse ? 'animate-pulse' : ''} bg-red-500 opacity-20`}
          />
        )}
      </div>
    );
  }

  return (
    <div className='relative'>
      {/* Health Bar Container */}
      <div
        className={`relative w-full h-6 bg-gray-800 rounded-full overflow-hidden shadow-inner border ${
          isInDanger ? 'border-red-500/50' : 'border-gray-700'
        }`}
      >
        {/* Health Fill */}
        <div
          className={`absolute top-0 left-0 h-full transition-all duration-150 ease-out ${
            pulseAnimation ? 'animate-pulse' : ''
          }`}
          style={{
            width: `${healthPercentage}%`,
            background: getHealthGradient(),
          }}
        />

        {/* Danger Zone Indicator */}
        {isInDanger && (
          <div
            className={`absolute inset-0 ${isDangerPulse ? 'animate-pulse' : ''} bg-red-500 opacity-20`}
          />
        )}

        {/* Health Percentage Text */}
        {showPercentage && (
          <div className='absolute inset-0 flex items-center justify-center'>
            <span
              className={`text-xs font-bold ${
                isInDanger ? 'text-white' : 'text-gray-900'
              } drop-shadow-md`}
            >
              {Math.round(healthPercentage)}%
            </span>
          </div>
        )}

        {/* Health Change Indicator */}
        {healthState.healthChangeReason && (
          <div className='absolute -top-8 right-0'>
            <HealthChangeIndicator
              reason={healthState.healthChangeReason}
              t={t}
            />
          </div>
        )}
      </div>

      {/* Health Status Labels */}
      <div className='flex justify-between mt-1 text-xs text-gray-400'>
        <span>0</span>
        <span className={isLow ? 'text-orange-400' : ''}>
          {isInDanger
            ? t('healthBar.danger', 'rhythmGame')
            : isLow
              ? t('healthBar.lowHealth', 'rhythmGame')
              : t('healthBar.okStatus', 'rhythmGame')}
        </span>
        <span>{healthState.maxHealth}</span>
      </div>
    </div>
  );
}

function HealthChangeIndicator({
  reason,
  t,
}: {
  reason: string;
  t: (key: string, namespace?: string) => string;
}) {
  const getIndicator = () => {
    switch (reason) {
      case 'perfect':
        return {
          text: t('healthBar.perfect', 'rhythmGame'),
          color: 'text-green-400',
          bg: 'bg-green-900',
        };
      case 'good':
        return {
          text: t('healthBar.good', 'rhythmGame'),
          color: 'text-blue-400',
          bg: 'bg-blue-900',
        };
      case 'ok':
        return {
          text: t('healthBar.ok', 'rhythmGame'),
          color: 'text-yellow-400',
          bg: 'bg-yellow-900',
        };
      case 'miss':
        return {
          text: t('healthBar.miss', 'rhythmGame'),
          color: 'text-red-400',
          bg: 'bg-red-900',
        };
      default:
        return null;
    }
  };

  const indicator = getIndicator();
  if (!indicator) return null;

  return (
    <div
      className={`px-2 py-1 rounded text-xs font-bold ${indicator.color} ${indicator.bg} animate-bounce`}
    >
      {indicator.text}
    </div>
  );
}
