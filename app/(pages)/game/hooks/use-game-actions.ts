import { Difficulty } from '@/lib/types/game-canvas-types';
import { useRouter } from 'next/navigation';
import { getDeviceInfo } from '../../../lib/utils/device-detection';

interface UseGameActionsProps {
  stateVars: any;
  gameRefs: any;
  timer: any;
  isMobile: boolean;
  difficulty: Difficulty;
  saveGameResult: any;
  params: any;
}

export function useGameActions({
  stateVars,
  gameRefs,
  timer,
  isMobile,
  difficulty,
  saveGameResult,
  params,
}: UseGameActionsProps) {
  const router = useRouter();

  const {
    state,
    setState,
    isReplaying,
    setScore,
    setCombo,
    setMaxCombo,
    setAccuracy,
  } = stateVars;

  const { game, player, lastFileName, gameStartTimeRef } = gameRefs;

  const finishGameAndRedirect = async (isInterrupted = false) => {
    const currentIsReplaying = isReplaying || game.current?.isInReplayMode();
    if (
      !game.current ||
      !player.current ||
      currentIsReplaying ||
      state === 'finished'
    ) {
      if (currentIsReplaying) {
        setState('finished');
        const replayId = params.get('replayId');
        if (replayId) {
          setTimeout(() => router.push(`/results?resultId=${replayId}`), 1000);
        }
      }
      return;
    }

    try {
      const gameStats = game.current.getHitStats();
      const {
        score: finalScore,
        accuracy: finalAccuracy,
        maxCombo: finalMaxCombo,
      } = game.current.getFinalStats();

      const meaningfulAttempt =
        Date.now() - (gameStartTimeRef.current || 0) > 5000 ||
        gameStats.perfect + gameStats.good > 0;
      if (!meaningfulAttempt && isInterrupted) {
        router.push('/songs');
        return;
      }

      const duration = timer.calculateActualPlayTime();
      const songDuration = player.current.getDuration();
      const finalDuration = duration > 0 ? duration : Math.round(songDuration);

      const gameResultData = {
        songId: params.get('songId') || `uploaded-${Date.now()}`,
        songName: params.get('title') || lastFileName.current || 'Unknown Song',
        score: finalScore,
        accuracy: finalAccuracy,
        perfect: gameStats.perfect,
        great: 0,
        good: gameStats.good,
        miss: gameStats.miss,
        maxCombo: finalMaxCombo,
        notes: {
          total: game.current.getTotalNotes(),
          perfect: gameStats.perfect,
          good: gameStats.good,
          miss: gameStats.miss,
          ok: (gameStats as any).ok || 0,
          early: (gameStats as any).early || 0,
        },
        duration: finalDuration,
        difficulty: difficulty,
        seasonId: params.get('seasonId') || undefined,
        playedAt: new Date(),
        clicks: game.current.getRawClicks(),
        canvasWidth: game.current.getCanvasDimensions().width,
        canvasHeight: game.current.getCanvasDimensions().height,
        deviceInfo: { ...getDeviceInfo(), isMobile },
      };

      const savedResult = await saveGameResult(gameResultData);

      if (savedResult?.success && savedResult.data?.id) {
        router.push(
          `/results?resultId=${savedResult.data.id}${isInterrupted ? '&interrupted=true' : ''}`
        );
      } else {
        const resParams = new URLSearchParams({
          score: finalScore.toString(),
          combo: game.current.getCombo().toString(),
          maxCombo: finalMaxCombo.toString(),
          accuracy: finalAccuracy.toFixed(1),
          perfect: gameStats.perfect.toString(),
          good: gameStats.good.toString(),
          miss: gameStats.miss.toString(),
        });
        if (params.get('title'))
          resParams.set('songName', params.get('title')!);
        else if (lastFileName.current) resParams.set('uploaded', 'true');
        if (isInterrupted) resParams.set('interrupted', 'true');
        router.push(`/results?${resParams.toString()}`);
      }
    } catch (error) {
      console.error('Error finishing game:', error);
      router.push(isInterrupted ? '/songs' : '/results?error=true');
    } finally {
      setState('finished');
      timer.resetTimer();
    }
  };

  const handleSongEnd = async () => {
    await finishGameAndRedirect(false);
  };

  const togglePause = () => {
    if (!player.current || !game.current || state === 'finished') return;
    if (state === 'playing') {
      player.current.pause();
      game.current.pause();
      timer.handlePause();
      setState('paused');
    } else if (state === 'paused') {
      player.current.play();
      game.current.resume();
      timer.handleResume();
      setState('playing');
    }
  };

  const handleRestart = () => {
    if (!player.current || !game.current) return;
    game.current.reset();
    player.current.seek(0);
    player.current.play();
    setScore(0);
    setCombo(0);
    setAccuracy(100);
    setState('playing');
  };

  const resetGame = () => {
    if (state === 'playing' || state === 'paused') {
      finishGameAndRedirect(true);
    } else {
      player.current?.dispose();
      player.current?.stop();
      game.current?.reset();
      router.push('/songs');
    }
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setAccuracy(100);
  };

  return {
    finishGameAndRedirect,
    handleSongEnd,
    togglePause,
    handleRestart,
    resetGame,
  };
}
