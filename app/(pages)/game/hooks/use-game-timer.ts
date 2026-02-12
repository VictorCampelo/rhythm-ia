import { useRef } from 'react';

export function useGameTimer() {
  const gameStartTimeRef = useRef<number | null>(null);
  const pausedTimeRef = useRef<number>(0);
  const pauseStartRef = useRef<number | null>(null);

  const resetTimer = () => {
    gameStartTimeRef.current = null;
    pausedTimeRef.current = 0;
    pauseStartRef.current = null;
  };

  const calculateActualPlayTime = (endTime: number = Date.now()): number => {
    if (!gameStartTimeRef.current) return 0;
    const totalTime = endTime - gameStartTimeRef.current;
    const actualPlayTimeMs = totalTime - pausedTimeRef.current;
    return Math.round(Math.max(0, actualPlayTimeMs) / 1000);
  };

  const handlePause = () => {
    pauseStartRef.current = Date.now();
  };

  const handleResume = () => {
    if (pauseStartRef.current) {
      const pauseDuration = Date.now() - pauseStartRef.current;
      pausedTimeRef.current += pauseDuration;
      pauseStartRef.current = null;
    }
  };

  return {
    gameStartTimeRef,
    pausedTimeRef,
    pauseStartRef,
    resetTimer,
    calculateActualPlayTime,
    handlePause,
    handleResume,
  };
}
