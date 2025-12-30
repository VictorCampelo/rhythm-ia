import { useState, useEffect, useRef, useCallback } from 'react';
import {
  HealthSystem,
  GameMode,
  HealthSystemState,
} from '../utils/health-system';

export interface UseHealthSystemProps {
  gameMode: GameMode;
  onGameOver?: () => void;
  onHealthChange?: (state: HealthSystemState) => void;
}

/**
 * Hook for managing the health system in rhythm game
 *
 * Provides:
 * - Health state management
 * - Automatic game over detection
 * - Health decay over time
 * - Performance tracking
 */
export function useHealthSystem({
  gameMode,
  onGameOver,
  onHealthChange,
}: UseHealthSystemProps) {
  const healthSystemRef = useRef<HealthSystem>(new HealthSystem(gameMode));
  const [healthState, setHealthState] = useState<HealthSystemState>(
    healthSystemRef.current.getState()
  );

  const lastUpdateTimeRef = useRef<number>(Date.now());
  const animationFrameRef = useRef<number | undefined>(undefined);

  // Update health system when game mode changes
  useEffect(() => {
    healthSystemRef.current.reset(gameMode);
    setHealthState(healthSystemRef.current.getState());
  }, [gameMode]);

  // Apply time-based health decay
  useEffect(() => {
    if (gameMode === 'free') return;

    const updateHealthDecay = () => {
      const now = Date.now();
      const deltaTime = now - lastUpdateTimeRef.current;
      lastUpdateTimeRef.current = now;

      // Only apply decay if game is actually playing
      if (deltaTime > 100) {
        // Prevent huge decay spikes
        healthSystemRef.current.applyTimeDecay(deltaTime);
        const newState = healthSystemRef.current.getState();

        console.log('Health decay - Current health:', newState.currentHealth);

        setHealthState(newState);
        onHealthChange?.(newState);

        // Check for game over
        if (newState.isGameOver && !healthState.isGameOver) {
          console.log('GAME OVER FROM DECAY!');
          onGameOver?.();
        }
      }

      animationFrameRef.current = requestAnimationFrame(updateHealthDecay);
    };

    // Start decay after 2 seconds delay
    const startDelay = setTimeout(() => {
      animationFrameRef.current = requestAnimationFrame(updateHealthDecay);
    }, 2000);

    return () => {
      clearTimeout(startDelay);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [gameMode, healthState.isGameOver, onGameOver, onHealthChange]);

  // Process hit results
  const processHit = useCallback(
    (accuracy: 'perfect' | 'good' | 'ok' | 'miss') => {
      console.log(
        'Processing hit:',
        accuracy,
        'Current health before:',
        healthState.currentHealth
      );

      healthSystemRef.current.processHit(accuracy);
      const newState = healthSystemRef.current.getState();
      console.log(
        'Health after hit:',
        newState.currentHealth,
        'Game over:',
        newState.isGameOver
      );

      setHealthState(newState);
      onHealthChange?.(newState);

      if (newState.isGameOver && !healthState.isGameOver) {
        console.log('GAME OVER TRIGGERED!');
        onGameOver?.();
      }
    },
    [
      healthState.isGameOver,
      healthState.currentHealth,
      onGameOver,
      onHealthChange,
    ]
  );

  // Reset health system
  const reset = useCallback((newGameMode?: GameMode) => {
    healthSystemRef.current.reset(newGameMode);
    setHealthState(healthSystemRef.current.getState());
    lastUpdateTimeRef.current = Date.now();
  }, []);

  // Get health utilities
  const getHealthPercentage = useCallback(() => {
    return healthSystemRef.current.getHealthPercentage();
  }, []);

  const getHealthColor = useCallback(() => {
    return healthSystemRef.current.getHealthColor();
  }, []);

  const isInDangerZone = useCallback(() => {
    return healthSystemRef.current.isInDangerZone();
  }, []);

  const getPerformanceTrend = useCallback(() => {
    return healthSystemRef.current.getPerformanceTrend();
  }, []);

  const getDifficultyRecommendation = useCallback(() => {
    return healthSystemRef.current.getDifficultyRecommendation();
  }, []);

  const getLastHealthChangeAmount = useCallback(() => {
    return healthSystemRef.current.getLastHealthChangeAmount();
  }, []);

  return {
    // State
    healthState,

    // Actions
    processHit,
    reset,

    // Utilities
    getHealthPercentage,
    getHealthColor,
    isInDangerZone,
    getPerformanceTrend,
    getDifficultyRecommendation,
    getLastHealthChangeAmount,

    // Direct access to health system (if needed)
    healthSystem: healthSystemRef.current,
  };
}
