import { Difficulty } from '@/lib/types/game-canvas-types';
import { useRouter } from 'next/navigation';
import { GameState } from '../../../lib/processing/game-processing/game-state';
import { MusicPlayer } from '../../../lib/utils/music-player';
import { gameSession } from '../utils/game-session';
import { getProxyUrl } from '../utils/helpers';

interface UseGameLoadersProps {
  isMobile: boolean;
  difficulty: Difficulty;
  t: (key: string, namespace?: string) => string;
  gameRefs: any;
  stateVars: any;
  timer: any;
}

export function useGameLoaders({
  isMobile,
  difficulty,
  t,
  gameRefs,
  stateVars,
  timer,
}: UseGameLoadersProps) {
  const router = useRouter();

  const { audioProc, game, player, countdownTimer, lastFileName } = gameRefs;
  const {
    setState,
    setProgress,
    setAnalysis,
    setIsReplaying,
    setCountdown,
    scheduleScoreUpdate,
  } = stateVars;

  const startCountdown = async () => {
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
          gameRefs.gameStartTimeRef.current = Date.now();
          timer.resetTimer();
          gameRefs.gameStartTimeRef.current = Date.now(); // Ensure it's set in both places if needed, but timer hook is better
          setState('playing');
        })();
      }
    };

    countdownTimer.current = requestAnimationFrame(tick);
  };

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
      player.current = new MusicPlayer(url, gameRefs.handleSongEnd);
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

      const audioFetchUrl = getProxyUrl(url, 'audio');
      let response: Response;
      try {
        response = await fetch(audioFetchUrl);
      } catch (fetchError) {
        const msg =
          fetchError instanceof Error ? fetchError.message : String(fetchError);
        throw new Error(
          msg === 'Failed to fetch'
            ? 'Não foi possível baixar o áudio. Verifique a URL e a conexão.'
            : msg
        );
      }
      if (!response.ok) {
        throw new Error(
          `Erro ao baixar áudio (${response.status}). Verifique a URL.`
        );
      }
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

      gameSession.file = file;
      gameSession.noteData = noteData;

      setProgress(80);
      setAnalysis(t('gameLogic.preparingGame', 'rhythmGame'));

      game.current = new GameState(noteData, isMobile, difficulty);
      game.current.onScoreUpdate = scheduleScoreUpdate;

      setProgress(90);
      setAnalysis(t('gameLogic.loadingAudio', 'rhythmGame'));

      const blobUrl = URL.createObjectURL(file);
      player.current = new MusicPlayer(blobUrl, gameRefs.handleSongEnd);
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

      setAnalysis(t('gameLogic.fetchingSongData', 'rhythmGame'));
      const musicResponse = await fetch(`/api/musics/${result.songId}`);
      if (!musicResponse.ok) {
        const errorMsg =
          musicResponse.status === 404
            ? 'This song no longer exists. It may have been deleted or was a temporary upload.'
            : 'Failed to fetch music data for replay';
        throw new Error(errorMsg);
      }
      const { data: music } = await musicResponse.json();

      let noteData: any[] = [];
      let rawNoteData: any = null;

      if (music.jsonUrl) {
        try {
          const jsonFetchUrl = getProxyUrl(music.jsonUrl, 'json');
          const jsonRes = await fetch(jsonFetchUrl);
          if (jsonRes.ok) {
            const jsonData = await jsonRes.json();
            rawNoteData = jsonData.data || jsonData;
          }
        } catch (error) {
          console.warn('Failed to load from jsonUrl:', error);
        }
      }

      if (!rawNoteData && result.difficulty) {
        try {
          const diff = result.difficulty.toLowerCase();
          const diffJsonUrl = `https://data.rhyffy.com/musics/${result.songId}-${diff}.json`;
          const diffJsonFetchUrl = getProxyUrl(diffJsonUrl, 'json');
          const diffJsonRes = await fetch(diffJsonFetchUrl);
          if (diffJsonRes.ok) {
            const diffJsonData = await diffJsonRes.json();
            rawNoteData = diffJsonData.data || diffJsonData;
          }
        } catch (error) {
          console.warn('Failed to load from difficulty-specific JSON:', error);
        }
      }

      if (!rawNoteData && music.notes) {
        rawNoteData = music.notes;
      }

      if (!rawNoteData) throw new Error('No note data found for this song');

      noteData = result.deviceInfo?.isMobile
        ? rawNoteData.mobile
        : rawNoteData.desktop;
      if (!noteData && result.difficulty)
        noteData = rawNoteData[result.difficulty.toLowerCase()];
      if (!noteData && rawNoteData.points) noteData = rawNoteData.points;
      if (!noteData && Array.isArray(rawNoteData)) noteData = rawNoteData;
      if (noteData && !Array.isArray(noteData) && (noteData as any).points)
        noteData = (noteData as any).points;

      if (!noteData || !Array.isArray(noteData))
        throw new Error('Invalid note data in replay');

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
      player.current = new MusicPlayer(audioFetchUrl, gameRefs.handleSongEnd);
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
    artworkUrl: string | null,
    songTitle?: string | null
  ) => {
    setState('loading');
    setProgress(0);
    try {
      setAnalysis(t('gameLogic.loading', 'rhythmGame'));
      await new Promise(resolve => setTimeout(resolve, 200));
      setProgress(15);

      setAnalysis(t('gameLogic.downloadingData', 'rhythmGame'));
      const jsonFetchUrl = getProxyUrl(jsonUrl, 'json');
      const res = await fetch(jsonFetchUrl);
      if (!res.ok) throw new Error(`Failed to load song data: ${res.status}`);

      setProgress(35);
      const responseData = await res.json();
      const data = responseData.data || responseData;
      setProgress(50);
      setAnalysis(t('gameLogic.processingData', 'rhythmGame'));
      await new Promise(resolve => setTimeout(resolve, 100));

      let noteData = isMobile ? data.mobile : data.desktop;
      if (!noteData && difficulty) noteData = data[difficulty.toLowerCase()];
      if (!noteData && data.points) noteData = data.points;
      if (!noteData && Array.isArray(data)) noteData = data;

      if (!noteData || !Array.isArray(noteData) || noteData.length === 0) {
        throw new Error(
          `No valid note data found for ${isMobile ? 'mobile' : 'desktop'} in ${songTitle}.json`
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
      const audioFetchUrl = getProxyUrl(musicUrl, 'audio');
      player.current = new MusicPlayer(audioFetchUrl, gameRefs.handleSongEnd);
      await player.current.load();
      setProgress(100);
      setAnalysis(t('gameLogic.ready', 'rhythmGame'));
      await new Promise(resolve => setTimeout(resolve, 200));
      startCountdown();
    } catch (e) {
      console.error('Error processing preloaded file:', e);
      router.push(
        `/songs?error=${encodeURIComponent(e instanceof Error ? e.message : String(e))}`
      );
    }
  };

  return {
    startFromSession,
    startUploaded,
    startReplay,
    startPreloaded,
    startCountdown,
  };
}
