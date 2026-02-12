import { useCallback, useState } from 'react';
import { GameStatus } from '../utils/types';

export function useGameStateVars() {
  const [state, setState] = useState<GameStatus>('waiting');
  const [isReplaying, setIsReplaying] = useState(false);
  const [performanceMode, setPerformanceMode] = useState(false);
  const [progress, setProgress] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [countdown, setCountdown] = useState(3);
  const [analysis, setAnalysis] = useState('');

  const scheduleScoreUpdate = useCallback((s: number, c: number, a: number) => {
    requestAnimationFrame(() => {
      setScore(s);
      setCombo(c);
      setMaxCombo(prev => Math.max(prev, c));
      setAccuracy(a);
    });
  }, []);

  return {
    state,
    setState,
    isReplaying,
    setIsReplaying,
    performanceMode,
    setPerformanceMode,
    progress,
    setProgress,
    score,
    setScore,
    combo,
    setCombo,
    maxCombo,
    setMaxCombo,
    accuracy,
    setAccuracy,
    countdown,
    setCountdown,
    analysis,
    setAnalysis,
    scheduleScoreUpdate,
  };
}
