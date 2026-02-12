import { useEffect, useRef } from 'react';
import CoreAudioProcessor from '../../../lib/processing/audio-processing';
import { GameState } from '../../../lib/processing/game-processing/game-state';
import { MusicPlayer } from '../../../lib/utils/music-player';

export function useGameEngineRefs() {
  const audioProc = useRef<CoreAudioProcessor | null>(null);
  const game = useRef<GameState | null>(null);
  const player = useRef<MusicPlayer | null>(null);
  const countdownTimer = useRef<number | null>(null);
  const lastFileName = useRef<string | null>(null);

  useEffect(() => {
    audioProc.current = new CoreAudioProcessor();
    return () => {
      audioProc.current?.dispose();
    };
  }, []);

  useEffect(() => {
    return () => {
      player.current?.dispose();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (countdownTimer.current) {
        cancelAnimationFrame(countdownTimer.current);
      }
    };
  }, []);

  return {
    audioProc,
    game,
    player,
    countdownTimer,
    lastFileName,
  };
}
