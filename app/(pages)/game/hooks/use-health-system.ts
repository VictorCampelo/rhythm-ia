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
  const lastRenderedHealthRef = useRef<number | null>(null);
  const lastRenderedGameOverRef = useRef<boolean>(false);

  // Update health system when game mode changes
  useEffect(() => {
    healthSystemRef.current.reset(gameMode);
    const state = healthSystemRef.current.getState();
    lastRenderedHealthRef.current = state.currentHealth;
    lastRenderedGameOverRef.current = state.isGameOver;
    setHealthState(state);
  }, [gameMode]);

  // Apply time-based health decay
  useEffect(() => {
    if (gameMode === 'free') return;

    const updateHealthDecay = () => {
      const now = Date.now();
      const deltaTime = now - lastUpdateTimeRef.current;
      lastUpdateTimeRef.current = now;

      if (deltaTime > 100) {
        healthSystemRef.current.applyTimeDecay(deltaTime);
        const newState = healthSystemRef.current.getState();

        const healthChanged =
          lastRenderedHealthRef.current !== null &&
          Math.floor(newState.currentHealth) !==
            Math.floor(lastRenderedHealthRef.current);
        const gameOverChanged =
          newState.isGameOver !== lastRenderedGameOverRef.current;

        if (healthChanged || gameOverChanged) {
          lastRenderedHealthRef.current = newState.currentHealth;
          lastRenderedGameOverRef.current = newState.isGameOver;
          setHealthState(newState);
          onHealthChange?.(newState);
          if (newState.isGameOver && gameOverChanged) {
            onGameOver?.();
          }
        }
      }

      animationFrameRef.current = requestAnimationFrame(updateHealthDecay);
    };

    const startDelay = setTimeout(() => {
      animationFrameRef.current = requestAnimationFrame(updateHealthDecay);
    }, 2000);

    return () => {
      clearTimeout(startDelay);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [gameMode, onGameOver, onHealthChange]);

  // Process hit results
  const processHit = useCallback(
    (accuracy: 'perfect' | 'good' | 'ok' | 'miss') => {
      healthSystemRef.current.processHit(accuracy);
      const newState = healthSystemRef.current.getState();

      lastRenderedHealthRef.current = newState.currentHealth;
      lastRenderedGameOverRef.current = newState.isGameOver;
      setHealthState(newState);
      onHealthChange?.(newState);

      if (newState.isGameOver && !healthState.isGameOver) {
        onGameOver?.();
      }
    },
    [healthState.isGameOver, onGameOver, onHealthChange]
  );

  // Reset health system
  const reset = useCallback((newGameMode?: GameMode) => {
    healthSystemRef.current.reset(newGameMode);
    const state = healthSystemRef.current.getState();
    lastRenderedHealthRef.current = state.currentHealth;
    lastRenderedGameOverRef.current = state.isGameOver;
    setHealthState(state);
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
