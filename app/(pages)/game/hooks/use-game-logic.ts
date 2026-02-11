import { Difficulty, OnsetData } from '@/lib/types/game-canvas-types';
import { useIntl } from '@/providers/IntlProvider';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useGameResults } from '../../../hooks/use-gam-results';
import CoreAudioProcessor from '../../../lib/processing/audio-processing';
import { GameState } from '../../../lib/processing/game-processing/game-state';
import { getDeviceInfo } from '../../../lib/utils/device-detection';
import { MusicPlayer } from '../../../lib/utils/music-player';

// Helper to convert R2 URLs to proxy URLs for CORS
const getProxyUrl = (url: string, format: 'json' | 'audio'): string => {
  if (url && url.includes('data.rhyffy.com')) {
    return `/api/r2-proxy?url=${encodeURIComponent(url)}&format=${format}`;
  }
  return url;
};

interface GameSession {
  file: File | null;
  noteData: OnsetData[] | null;
  artworkUrl: string | null;
}

export const gameSession: GameSession = {
  file: null,
  noteData: null,
  artworkUrl: null,
};

export type GameStatus =
  | 'waiting'
  | 'loading'
  | 'countdown'
  | 'playing'
  | 'paused'
  | 'finished';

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
  const seasonId = params.get('seasonId');
  const replayId = params.get('replayId');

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
  const lastFileName = useRef<string | null>(null);

  // Track actual play time for accurate time-based challenges
  const gameStartTimeRef = useRef<number | null>(null);
  const pausedTimeRef = useRef<number>(0); // Total time spent paused
  const pauseStartRef = useRef<number | null>(null); // When the current pause started

  const audioProc = useRef<CoreAudioProcessor | null>(null);
  const game = useRef<GameState | null>(null);
  const player = useRef<MusicPlayer | null>(null);
  const countdownTimer = useRef<number | null>(null);

  // Defer score/combo/accuracy state updates to next frame to avoid click stutter:
  // hit effects and audio run immediately; React re-render happens after the next paint.
  const scheduleScoreUpdate = useCallback((s: number, c: number, a: number) => {
    requestAnimationFrame(() => {
      setScore(s);
      setCombo(c);
      setMaxCombo(m => Math.max(m, c));
      setAccuracy(a);
    });
  }, []);

  useEffect(() => {
    // This effect ensures the music player is properly disposed of when the game is over or the user navigates away.
    return () => {
      player.current?.dispose();
    };
  }, []);

  useEffect(() => {
    // Cleanup function to cancel animation frame when the component unmounts
    return () => {
      if (countdownTimer.current) {
        cancelAnimationFrame(countdownTimer.current);
      }
    };
  }, []);

  useEffect(() => {
    audioProc.current = new CoreAudioProcessor();
    return () => {
      audioProc.current?.dispose();
    };
  }, []);

  useEffect(() => {
    if (!canStartLoading) {
      setAnalysis(t('gameLogic.waitingForAd', 'rhythmGame'));
      return;
    }

    if (replayId) {
      startReplay(replayId);
    } else if (songId && musicUrl && jsonUrl) {
      startPreloaded(songId, musicUrl, jsonUrl, artworkUrl);
    } else if (uploadedUrl && fileName) {
      startUploaded(uploadedUrl, fileName);
    } else if (gameSession.file && gameSession.noteData) {
      startFromSession();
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

  // REDUNDANT: Removed the useEffect that was overwriting the resultId redirection.
  // The redirection is now handled exclusively by handleSongEnd or resetGame via a consolidated path.

  const startFromSession = async () => {
    setState('loading');
    setProgress(0);
    if (!gameSession.file || !gameSession.noteData) {
      router.push('/songs?error=No session data found. Please select a song.');
      return;
    }

    try {
      setAnalysis(t('gameLogic.reloading', 'rhythmGame'));
      await new Promise(resolve => setTimeout(resolve, 100));
      setProgress(20);
      setAnalysis(t('gameLogic.preparingData', 'rhythmGame'));
      await new Promise(resolve => setTimeout(resolve, 100));

      lastFileName.current = gameSession.file.name;

      setProgress(40);
      setAnalysis(t('gameLogic.preparingGame', 'rhythmGame'));
      await new Promise(resolve => setTimeout(resolve, 100));

      game.current = new GameState(gameSession.noteData, isMobile, difficulty);
      game.current.onScoreUpdate = scheduleScoreUpdate;

      setProgress(70);
      setAnalysis(t('gameLogic.loadingAudio', 'rhythmGame'));
      const url = URL.createObjectURL(gameSession.file);
      player.current = new MusicPlayer(url, handleSongEnd);
      await player.current.load();

      setProgress(100);
      setAnalysis(t('gameLogic.ready', 'rhythmGame'));
      await new Promise(resolve => setTimeout(resolve, 200));

      startCountdown();
    } catch (e) {
      console.error('Error processing from session:', e);
      const errorMessage = e instanceof Error ? e.message : String(e);
      router.push(`/songs?error=${encodeURIComponent(errorMessage)}`);
    }
  };

  const startUploaded = async (url: string, name: string) => {
    setState('loading');
    setProgress(0);
    try {
      setAnalysis(t('gameLogic.downloading', 'rhythmGame'));
      lastFileName.current = name;

      // Use proxy for R2 URLs to avoid CORS issues
      const audioFetchUrl = getProxyUrl(url, 'audio');
      const response = await fetch(audioFetchUrl);
      const blob = await response.blob();
      const file = new File([blob], name, { type: blob.type });

      setProgress(15);
      setAnalysis(t('gameLogic.analyzingAudio', 'rhythmGame'));

      const { onsets: noteData } = await audioProc.current!.processAudio(
        file,
        (p: number) => {
          const adjustedProgress = Math.round(15 + p * 0.6);
          setProgress(adjustedProgress);
          if (p < 30) {
            setAnalysis(t('gameLogic.decodingAudio', 'rhythmGame'));
          } else if (p < 70) {
            setAnalysis(t('gameLogic.detectingBeats', 'rhythmGame'));
          } else if (p < 95) {
            setAnalysis(t('gameLogic.processingData', 'rhythmGame'));
          } else {
            setAnalysis(t('gameLogic.finishing', 'rhythmGame'));
          }
        },
        difficulty
      );

      // Save to session
      gameSession.file = file;
      gameSession.noteData = noteData;

      setProgress(80);
      setAnalysis(t('gameLogic.preparingGame', 'rhythmGame'));

      game.current = new GameState(noteData, isMobile, difficulty);
      game.current.onScoreUpdate = scheduleScoreUpdate;

      setProgress(90);
      setAnalysis(t('gameLogic.loadingAudio', 'rhythmGame'));

      // Use blob URL from the fetched file instead of original URL
      const blobUrl = URL.createObjectURL(file);
      player.current = new MusicPlayer(blobUrl, handleSongEnd);
      await player.current.load();

      setProgress(100);
      setAnalysis(t('gameLogic.ready', 'rhythmGame'));
      await new Promise(resolve => setTimeout(resolve, 200));

      startCountdown();
    } catch (e) {
      console.error('Error processing uploaded file:', e);
      const errorMessage = e instanceof Error ? e.message : String(e);
      router.push(`/songs?error=${encodeURIComponent(errorMessage)}`);
    }
  };

  /**
   * Consolidates result saving and redirection.
   * Can be called when the song ends naturally or when the user quits early.
   */
  const finishGameAndRedirect = async (isInterrupted = false) => {
    if (
      !game.current ||
      !player.current ||
      isReplaying ||
      state === 'finished'
    ) {
      if (isReplaying) {
        setState('finished');
        // Redirect back to results page after replay
        const replayId = params.get('replayId');
        if (replayId) {
          setTimeout(() => {
            router.push(`/results?resultId=${replayId}`);
          }, 1000);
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

      // Only save if it's a meaningful attempt (played > 5s or has >= 1 perfect/good hit)
      const meaningfulAttempt =
        Date.now() - (gameStartTimeRef.current || 0) > 5000 ||
        gameStats.perfect + gameStats.good > 0;

      if (!meaningfulAttempt && isInterrupted) {
        router.push('/songs');
        return;
      }

      // Calculate actual play time in seconds, accounting for pause time
      let actualPlayTime = 0;
      if (gameStartTimeRef.current) {
        const endTime = Date.now();
        const totalTime = endTime - gameStartTimeRef.current;
        // Subtract the time spent paused
        const actualPlayTimeMs = totalTime - pausedTimeRef.current;
        actualPlayTime = Math.round(Math.max(0, actualPlayTimeMs) / 1000);
      }

      // Use the song duration as fallback if we couldn't calculate actual play time
      const songDuration = player.current.getDuration();
      const duration =
        actualPlayTime > 0 ? actualPlayTime : Math.round(songDuration);

      const deviceInfo = getDeviceInfo();
      const currentSongName =
        songTitle || lastFileName.current || 'Unknown Song';

      const gameResultData = {
        songId: songId || `uploaded-${Date.now()}`,
        songName: currentSongName,
        score: finalScore,
        accuracy: finalAccuracy,
        perfect: gameStats.perfect,
        great: 0, // Not tracked separately in game state yet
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
        duration: duration, // This is now the actual play time in seconds
        difficulty: difficulty,
        seasonId: seasonId || undefined,
        playedAt: new Date(),
        clicks: game.current.getRawClicks(), // Send raw clicks for backend verification
        canvasWidth: game.current.getCanvasDimensions().width,
        canvasHeight: game.current.getCanvasDimensions().height,
        deviceInfo: {
          ...deviceInfo,
          isMobile: isMobile,
        },
      };

      const savedResult = await saveGameResult(gameResultData);

      if (savedResult?.success && savedResult.data?.id) {
        router.push(
          `/results?resultId=${savedResult.data.id}${isInterrupted ? '&interrupted=true' : ''}`
        );
      } else {
        const params = new URLSearchParams({
          score: finalScore.toString(),
          combo: game.current.getCombo().toString(),
          maxCombo: finalMaxCombo.toString(),
          accuracy: finalAccuracy.toFixed(1),
          perfect: gameStats.perfect.toString(),
          good: gameStats.good.toString(),
          miss: gameStats.miss.toString(),
        });

        if (songTitle) {
          params.set('songName', songTitle);
        } else if (lastFileName.current) {
          params.set('uploaded', 'true');
        }
        if (isInterrupted) {
          params.set('interrupted', 'true');
        }
        router.push(`/results?${params.toString()}`);
      }
    } catch (error) {
      console.error('Error finishing game:', error);
      if (isInterrupted) {
        router.push('/songs');
      } else {
        router.push('/results?error=true');
      }
    } finally {
      setState('finished');
      // Reset the game timer tracking when game is finished
      gameStartTimeRef.current = null;
      pausedTimeRef.current = 0;
      pauseStartRef.current = null;
    }
  };

  const handleSongEnd = async () => {
    await finishGameAndRedirect(false);
  };

  const startReplay = async (id: string) => {
    setState('loading');
    setIsReplaying(true);
    setProgress(0);
    try {
      setAnalysis(t('gameLogic.loadingReplay', 'rhythmGame'));
      const response = await fetch(`/api/game-results/${id}`);
      if (!response.ok) throw new Error('Failed to fetch replay data');

      const { data: result } = await response.json();
      if (!result || !result.clicks)
        throw new Error('Replay data is incomplete');

      // Now fetch song data as well
      setAnalysis(t('gameLogic.fetchingSongData', 'rhythmGame'));
      const musicResponse = await fetch(`/api/musics/${result.songId}`);
      if (!musicResponse.ok) {
        const errorMsg = musicResponse.status === 404
          ? 'This song no longer exists. It may have been deleted or was a temporary upload.'
          : 'Failed to fetch music data for replay';
        throw new Error(errorMsg);
      }
      const { data: music } = await musicResponse.json();

      let noteData: any[] = [];
      let rawNoteData: any = null;

      // Try to fetch from jsonUrl first (for older songs)
        if (music.jsonUrl) {
          try {
            const jsonFetchUrl = getProxyUrl(music.jsonUrl, 'json');
            const jsonRes = await fetch(jsonFetchUrl);
            if (jsonRes.ok) {
              const jsonData = await jsonRes.json();
              rawNoteData = jsonData.data || jsonData;
              console.log('Replay - Loaded from jsonUrl');
            }
          } catch (error) {
            console.warn('Failed to load from jsonUrl:', error);
          }
        }

        // Try difficulty-specific JSON file (Studio format: songId-difficulty.json)
        if (!rawNoteData && result.difficulty) {
          try {
            const diff = result.difficulty.toLowerCase();
            const diffJsonUrl = `https://data.rhyffy.com/musics/${result.songId}-${diff}.json`;
            const diffJsonFetchUrl = getProxyUrl(diffJsonUrl, 'json');
            console.log(`Trying difficulty-specific JSON: ${diffJsonUrl}`);

            const diffJsonRes = await fetch(diffJsonFetchUrl);
            if (diffJsonRes.ok) {
              const diffJsonData = await diffJsonRes.json();
              // The JSON might be wrapped in {success, data, meta} or have the data directly
              if (diffJsonData.data) {
                rawNoteData = diffJsonData.data;
                console.log('Extracted from .data wrapper:', rawNoteData);
              } else if (diffJsonData.mobile || diffJsonData.desktop || diffJsonData.metadata) {
                rawNoteData = diffJsonData;
              } else {
                rawNoteData = diffJsonData;
              }
              console.log(`✅ Loaded from difficulty-specific JSON (${diff})`);
            }
          } catch (error) {
            console.warn('Failed to load from difficulty-specific JSON:', error);
          }
        }

        // Fallback to music.notes (for Studio-created songs)
        if (!rawNoteData && music.notes) {
          rawNoteData = music.notes;
          console.log('Replay - Using music.notes from database');
        }

        if (!rawNoteData) {
          throw new Error('No note data found for this song');
        }

        console.log('Replay - Raw Note Data keys:', Object.keys(rawNoteData));
        console.log('Replay - Result Difficulty:', result.difficulty);
        console.log('Replay - Device Info:', result.deviceInfo);

        noteData = result.deviceInfo?.isMobile
          ? rawNoteData.mobile
          : rawNoteData.desktop;

        // Try difficulty-based fallback (easy, medium, hard)
        if (!noteData && result.difficulty) {
          const diff = result.difficulty.toLowerCase();
          noteData = rawNoteData[diff];
          if (noteData) console.log('Found noteData via difficulty:', diff);
        }

        // Try 'points' fallback (Studio format)
        if (!noteData && rawNoteData.points) {
          noteData = rawNoteData.points;
          console.log('Found noteData via points key');
        }

        // Fallback if the JSON is just an array
        if (!noteData && Array.isArray(rawNoteData)) {
          noteData = rawNoteData;
          console.log('Found noteData as raw array');
        }

        if (noteData && !Array.isArray(noteData) && (noteData as any).points) {
          noteData = (noteData as any).points;
          console.log('Found nested points in noteData');
        }

        if (!noteData || !Array.isArray(noteData)) {
          console.error('Invalid note data:', noteData);
          console.error('Available keys in rawNoteData:', Object.keys(rawNoteData));
          console.error('Full rawNoteData:', rawNoteData);
          console.error('Result difficulty:', result.difficulty);
          console.error('music.notes:', music.notes);
          throw new Error('Invalid note data in replay - no valid notes found for this difficulty');
        }


        console.log(`✅ Loaded ${noteData.length} notes from music data`);

      game.current = new GameState(
        noteData,
        result.deviceInfo?.isMobile,
        result.difficulty
      );
      game.current.setReplayData(
        result.clicks,
        result.canvasWidth || 1000,
        result.canvasHeight || 1000
      );
      game.current.onScoreUpdate = scheduleScoreUpdate;

      const audioFetchUrl = getProxyUrl(music.musicUrl, 'audio');
      player.current = new MusicPlayer(audioFetchUrl, handleSongEnd);
      await player.current.load();

      setProgress(100);
      setAnalysis(t('gameLogic.replayReady', 'rhythmGame'));
      await new Promise(resolve => setTimeout(resolve, 200));
      startCountdown();
    } catch (e) {
      console.error('Error starting replay:', e);
      router.push(
        `/songs?error=${encodeURIComponent(e instanceof Error ? e.message : 'Unknown error')}`
      );
    }
  };

  const startPreloaded = async (
    _songId: string,
    musicUrl: string,
    jsonUrl: string,
    artworkUrl: string | null
  ) => {
    setState('loading');
    setProgress(0);
    try {
      setAnalysis(t('gameLogic.loading', 'rhythmGame'));
      await new Promise(resolve => setTimeout(resolve, 200));
      setProgress(15);

      setAnalysis(t('gameLogic.downloadingData', 'rhythmGame'));
      // Use proxy for R2 URLs to avoid CORS issues
      const jsonFetchUrl = getProxyUrl(jsonUrl, 'json');
      console.log('Fetching JSON from:', jsonFetchUrl);
      let res;
      try {
        res = await fetch(jsonFetchUrl);
      } catch (fetchError) {
        console.error('Fetch network error:', fetchError);
        throw new Error(
          `Network error loading song data: ${fetchError instanceof Error ? fetchError.message : 'Unknown error'}`
        );
      }
      if (!res.ok) {
        console.error('Fetch failed:', res.status, res.statusText);
        throw new Error(
          `Failed to load song data: ${res.status} ${res.statusText}`
        );
      }
      setProgress(35);
      const responseData = await res.json();
      // The proxy wraps the response in { success: true, data: ... }
      const data = responseData.data || responseData;
      setProgress(50);
      setAnalysis(t('gameLogic.processingData', 'rhythmGame'));
      await new Promise(resolve => setTimeout(resolve, 100));

      let noteData = isMobile ? data.mobile : data.desktop;

      // Try difficulty-based fallback (easy, medium, hard)
      if (!noteData && difficulty) {
        const diff = difficulty.toLowerCase();
        noteData = data[diff];
      }

      // Try 'points' fallback (Studio format)
      if (!noteData && data.points) {
        noteData = data.points;
      }

      // Fallback if the JSON is just an array
      if (!noteData && Array.isArray(data)) {
        noteData = data;
      }

      if (!noteData || !Array.isArray(noteData) || noteData.length === 0) {
        throw new Error(
          `No valid note data found for ${
            isMobile ? 'mobile' : 'desktop'
          } in ${songTitle}.json`
        );
      }

      gameSession.file = null;
      gameSession.noteData = noteData;
      gameSession.artworkUrl = artworkUrl;

      setProgress(70);
      setAnalysis(t('gameLogic.preparingGame', 'rhythmGame'));
      await new Promise(resolve => setTimeout(resolve, 100));

      game.current = new GameState(noteData, isMobile, difficulty);
      game.current.onScoreUpdate = scheduleScoreUpdate;
      setProgress(85);
      setAnalysis(t('gameLogic.loadingAudio', 'rhythmGame'));
      // Use proxy for R2 audio URLs to avoid CORS issues
      const audioFetchUrl = getProxyUrl(musicUrl, 'audio');
      player.current = new MusicPlayer(audioFetchUrl, handleSongEnd);
      await player.current.load();
      setProgress(100);
      setAnalysis(t('gameLogic.ready', 'rhythmGame'));
      await new Promise(resolve => setTimeout(resolve, 200));
      startCountdown();
    } catch (e) {
      console.error('Error processing preloaded file:', e);
      const errorMessage = e instanceof Error ? e.message : String(e);
      router.push(`/songs?error=${encodeURIComponent(errorMessage)}`);
    }
  };

  const startCountdown = () => {
    setState('countdown');
    setCountdown(3);
    const startTime = performance.now();

    const tick = () => {
      const elapsedTime = performance.now() - startTime;
      const secondsRemaining = 3 - Math.floor(elapsedTime / 1000);
      const newCountdown = Math.max(0, secondsRemaining);

      setCountdown(newCountdown);

      if (newCountdown > 0) {
        countdownTimer.current = requestAnimationFrame(tick);
      } else {
        (async () => {
          await player.current?.play();
          // Record the actual game start time when the music begins playing
          gameStartTimeRef.current = Date.now();
          // Reset pause tracking for the new game
          pausedTimeRef.current = 0;
          pauseStartRef.current = null;
          setState('playing');
        })();
      }
    };

    countdownTimer.current = requestAnimationFrame(tick);
  };

  const togglePause = () => {
    if (!player.current || !game.current || state === 'finished') return;
    if (state === 'playing') {
      player.current.pause();
      game.current.pause();
      // Record when the pause started
      pauseStartRef.current = Date.now();
      setState('paused');
    } else if (state === 'paused') {
      player.current.play();
      game.current.resume();
      // Calculate how long we were paused and add it to the total paused time
      if (pauseStartRef.current) {
        const pauseDuration = Date.now() - pauseStartRef.current;
        pausedTimeRef.current += pauseDuration;
        pauseStartRef.current = null;
      }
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
    // If player has made progress, try to save the result as an "interrupted" run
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
    state,
    performanceMode,
    progress,
    score,
    combo,
    maxCombo,
    accuracy,
    countdown,
    analysis,
    game,
    player,
    setPerformanceMode,
    togglePause,
    handleRestart,
    resetGame,
    artworkUrl,
  };
}
