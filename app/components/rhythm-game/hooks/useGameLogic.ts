import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import CoreAudioProcessor from "../../../lib/audio";
import { GameState } from "../../../lib/game-state";
import { MusicPlayer } from "../../../lib/music-player";
import { gameSession } from "../../../lib/game-session";
import { useGameResults } from "../../../hooks/useGameResults";
import { getDeviceInfo } from "../../../lib/utils/device-detection";

export type GameStatus =
  | "loading"
  | "countdown"
  | "playing"
  | "paused"
  | "finished";

interface useGameLogicProps {
  isMobile: boolean;
}

/**
 * A custom hook to manage the core logic of the rhythm game.
 * It handles state transitions, audio processing, game state updates,
 * and navigation.
 * @returns An object containing the game state and control functions.
 */
export function useGameLogic({ isMobile }: useGameLogicProps) {
  const router = useRouter();
  const params = useSearchParams();
  const { data: session } = useSession();
  const { saveGameResult } = useGameResults();

  const songName = params.get("songName");
  const uploadedUrl = params.get("uploadedUrl");
  const fileName = params.get("fileName");
  const useSessionParam = params.get("useSession");
  const artworkUrl = params.get("artworkUrl");

  const [state, setState] = useState<GameStatus>("loading");
  const [performanceMode, setPerformanceMode] = useState(false);
  const [progress, setProgress] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [countdown, setCountdown] = useState(3);
  const [analysis, setAnalysis] = useState("");
  const lastFileName = useRef<string | null>(null);

  const audioProc = useRef<CoreAudioProcessor | null>(null);
  const game = useRef<GameState | null>(null);
  const player = useRef<MusicPlayer | null>(null);
  const countdownTimer = useRef<number | null>(null);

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
    if (songName) {
      startPreloaded(songName, artworkUrl);
    } else if (uploadedUrl && fileName) {
      startUploaded(uploadedUrl, fileName);
    } else if (useSessionParam) {
      startFromSession();
    } else {
      router.push("/songs");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [songName, uploadedUrl, fileName, useSessionParam, artworkUrl]);

  useEffect(() => {
    if (state === "finished") {
      const gameStats = game.current?.getHitStats() || { perfect: 0, good: 0, miss: 0 };
      const params = new URLSearchParams({
        score: score.toString(),
        combo: combo.toString(),
        maxCombo: maxCombo.toString(),
        accuracy: accuracy.toFixed(1),
        perfect: gameStats.perfect.toString(),
        good: gameStats.good.toString(),
        miss: gameStats.miss.toString(),
      });

      if (songName) {
        params.set("songName", songName);
      } else if (lastFileName.current) {
        params.set("uploaded", "true");
      }

      router.push(`/results?${params.toString()}`);
    }
  }, [state, score, combo, maxCombo, accuracy, router, songName]);

  const startFromSession = async () => {
    setState("loading");
    if (!gameSession.file || !gameSession.noteData) {
      router.push("/songs?error=No session data found. Please select a song.");
      return;
    }

    try {
      setAnalysis(`Recarregando ${gameSession.file.name}...`);
      lastFileName.current = gameSession.file.name;
      game.current = new GameState(gameSession.noteData, isMobile);
      game.current.onScoreUpdate = (s, c, a) => {
        setScore(s);
        setCombo(c);
        setMaxCombo((m) => Math.max(m, c));
        setAccuracy(a);
      };

      const url = URL.createObjectURL(gameSession.file);
      player.current = new MusicPlayer(url, handleSongEnd);
      await player.current.load();

      setProgress(100);
      setAnalysis("Pronto!");
      await new Promise((resolve) => setTimeout(resolve, 200));

      startCountdown();
    } catch (e) {
      console.error("Error processing from session:", e);
      const errorMessage = e instanceof Error ? e.message : String(e);
      router.push(`/songs?error=${encodeURIComponent(errorMessage)}`);
    }
  };

  const startUploaded = async (url: string, name: string) => {
    setState("loading");
    setProgress(0);
    try {
      setAnalysis(`Analisando ${name}...`);
      lastFileName.current = name;
      await new Promise((resolve) => setTimeout(resolve, 500));

      const response = await fetch(url);
      const blob = await response.blob();
      const file = new File([blob], name, { type: blob.type });

      setProgress(20);
      setAnalysis(`Detectando batidas...`);
      await new Promise((resolve) => setTimeout(resolve, 300));

      const noteData = await audioProc.current!.processAudio(
        file,
        (p: number) => {
          setProgress(20 + p * 0.4);
        }
      );

      // Save to session
      gameSession.file = file;
      gameSession.noteData = noteData;

      setProgress(70);
      setAnalysis(`Preparando jogo...`);
      await new Promise((resolve) => setTimeout(resolve, 300));

      game.current = new GameState(noteData, isMobile);
      game.current.onScoreUpdate = (s, c, a) => {
        setScore(s);
        setCombo(c);
        setMaxCombo((m) => Math.max(m, c));
        setAccuracy(a);
      };

      setProgress(85);
      setAnalysis(`Carregando áudio...`);

      player.current = new MusicPlayer(url, handleSongEnd);
      await player.current.load();

      setProgress(100);
      setAnalysis(`Pronto!`);
      await new Promise((resolve) => setTimeout(resolve, 200));

      startCountdown();
    } catch (e) {
      console.error("Error processing uploaded file:", e);
      const errorMessage = e instanceof Error ? e.message : String(e);
      router.push(`/songs?error=${encodeURIComponent(errorMessage)}`);
    }
  };

  const handleSongEnd = async () => {
    if (session?.user?.email && game.current && player.current) {
      try {
        const gameStats = game.current.getHitStats();
        const duration = player.current.getDuration();
        const deviceInfo = getDeviceInfo();

        const currentSongName = songName || lastFileName.current || "Unknown Song";
        const songId = songName || `uploaded-${Date.now()}`;

        const gameResultData = {
          songId,
          songName: currentSongName,
          score,
          accuracy,
          maxCombo,
          notes: {
            total: game.current.getTotalNotes(),
            perfect: gameStats.perfect,
            good: gameStats.good,
            miss: gameStats.miss,
          },
          duration: Math.round(duration),
          difficulty: isMobile ? "mobile" : "desktop",
          playedAt: new Date(),
          deviceInfo: {
            ...deviceInfo,
            isMobile: isMobile,
          },
        };

        const savedResult = await saveGameResult(gameResultData);

        if (savedResult && savedResult.id) {
          router.push(`/results?resultId=${savedResult.id}`);
        } else {
          router.push('/songs?error=Could not save game result.');
        }

      } catch (error) {
        console.error("Error saving game result:", error);
      }
    } else {
      // For non-logged in users, fallback to old method
      const gameStats = game.current?.getHitStats() || { perfect: 0, good: 0, miss: 0 };
      const params = new URLSearchParams({
        score: score.toString(),
        combo: combo.toString(),
        maxCombo: maxCombo.toString(),
        accuracy: accuracy.toFixed(1),
        perfect: gameStats.perfect.toString(),
        good: gameStats.good.toString(),
        miss: gameStats.miss.toString(),
      });

      if (songName) {
        params.set("songName", songName);
      } else if (lastFileName.current) {
        params.set("uploaded", "true");
      }
      router.push(`/results?${params.toString()}`);
    }
    setState("finished");
  };

  const startPreloaded = async (name: string, artworkUrl: string | null) => {
    setState("loading");
    setProgress(0);
    try {
      setAnalysis(`Loading ${name}...`);
      const res = await fetch(`/musics/${name}.json`);
      if (!res.ok) {
        throw new Error(`Failed to load song data: ${res.status} ${res.statusText}`);
      }
      const data = await res.json();
      setProgress(50);
      const noteData = isMobile ? data.mobile : data.desktop;

      if (!noteData || !Array.isArray(noteData) || noteData.length === 0) {
        throw new Error(`No valid note data found for ${isMobile ? 'mobile' : 'desktop'} in ${name}.json`);
      }

      // Clear session data for preloaded songs
      gameSession.file = null;
      gameSession.noteData = noteData;
      gameSession.artworkUrl = artworkUrl;

      game.current = new GameState(noteData, isMobile);
      game.current.onScoreUpdate = (s, c, a) => {
        setScore(s);
        setCombo(c);
        setMaxCombo((m) => Math.max(m, c));
        setAccuracy(a);
      };
      player.current = new MusicPlayer(`/musics/${name}.mp3`, handleSongEnd);
      await player.current.load();
      setProgress(100);
      startCountdown();
    } catch (e) {
      console.error("Error processing preloaded file:", e);
      const errorMessage = e instanceof Error ? e.message : String(e);
      router.push(`/songs?error=${encodeURIComponent(errorMessage)}`);
    }
  };

  const startCountdown = () => {
    setState("countdown");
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
          setState("playing");
        })();
      }
    };

    countdownTimer.current = requestAnimationFrame(tick);
  };

  const togglePause = () => {
    if (!player.current || !game.current || state === "finished") return;
    if (state === "playing") {
      player.current.pause();
      game.current.pause();
      setState("paused");
    } else if (state === "paused") {
      player.current.play();
      game.current.resume();
      setState("playing");
    }
  };

  const handleRestart = () => {
    if (!player.current || !game.current) return;
    game.current.reset();
    player.current.restart();
    setScore(0);
    setCombo(0);
    setAccuracy(100);
    setState("playing");
  };

  const resetGame = () => {
    player.current?.dispose();
    player.current?.stop();
    game.current?.reset();
    router.push("/songs");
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
