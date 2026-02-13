import { Difficulty } from '@/lib/types/game-canvas-types';
import { useIntl } from '@/providers/IntlProvider';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { useGameResults } from '../../../hooks/use-gam-results';

import { gameSession } from '../utils/game-session';
import { useGameActions } from './use-game-actions';
import { useGameEngineRefs } from './use-game-engine-refs';
import { useGameLoaders } from './use-game-loaders';
import { useGameStateVars } from './use-game-state-vars';
import { useGameTimer } from './use-game-timer';

interface UseGameLogicProps {
  isMobile: boolean;
  canStartLoading?: boolean;
}

/**
 * A custom hook to manage the core logic of the rhythm game.
 * It handles state transitions, audio processing, game state updates,
 * and navigation.
 * @returns An object containing the game state and control functions.
 */
export function useGameLogic({
  isMobile,
  canStartLoading = true,
}: UseGameLogicProps) {
  const router = useRouter();
  const params = useSearchParams();
  const { saveGameResult } = useGameResults();
  const { t } = useIntl();

  const songId = params.get('songId');
  const musicUrl = params.get('musicUrl');
  const jsonUrl = params.get('jsonUrl');
  const artworkUrl = params.get('imageUrl');
  const songTitle = params.get('title');
  const uploadedUrl = params.get('uploadedUrl');
  const fileName = params.get('fileName');
  const difficulty = (params.get('difficulty') as Difficulty) || 'medium';
  const replayId = params.get('replayId');

  // 1. Initialize Sub-hooks
  const stateVars = useGameStateVars();
  const gameRefs = useGameEngineRefs();
  const timer = useGameTimer();

  // 2. Initialize Actions (needs refs and state)
  const actions = useGameActions({
    stateVars,
    gameRefs: { ...gameRefs, ...timer }, // Merge for convenience
    timer,
    isMobile,
    difficulty,
    saveGameResult,
    params,
  });

  // Attach handleSongEnd to gameRefs for loaders to use
  (gameRefs as any).handleSongEnd = actions.handleSongEnd;
  (gameRefs as any).gameStartTimeRef = timer.gameStartTimeRef; // Sync refs

  // 3. Initialize Loaders (needs everything else)
  const loaders = useGameLoaders({
    isMobile,
    difficulty,
    t,
    gameRefs: { ...gameRefs, ...timer },
    stateVars,
    timer,
  });

  // 4. Effects for Game Initialization
  useEffect(() => {
    if (!canStartLoading) {
      stateVars.setAnalysis(t('gameLogic.waitingForAd', 'rhythmGame'));
      return;
    }

    if (replayId) {
      loaders.startReplay(replayId);
    } else if (songId && musicUrl && jsonUrl) {
      loaders.startPreloaded(songId, musicUrl, jsonUrl, artworkUrl, songTitle);
    } else if (uploadedUrl && fileName) {
      loaders.startUploaded(uploadedUrl, fileName);
    } else if (gameSession.file && gameSession.noteData) {
      loaders.startFromSession();
    } else {
      router.push('/songs');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    songId,
    musicUrl,
    jsonUrl,
    artworkUrl,
    uploadedUrl,
    fileName,
    replayId,
    canStartLoading,
  ]);

  return {
    ...stateVars,
    game: gameRefs.game,
    player: gameRefs.player,
    ...actions,
    artworkUrl,
  };
}
