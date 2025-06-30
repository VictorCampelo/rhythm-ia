import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import CoreAudioProcessor from "../../../lib/audio";
import { GameState } from "../../../lib/game-state";
import { MusicPlayer } from "../../../lib/music-player";

export type GameStatus =
  | "loading"
  | "countdown"
  | "playing"
  | "paused"
  | "finished";

interface useGameLogicProps {
  songName: string | null;
  uploadedUrl: string | null;
  fileName: string | null;
  isMobile: boolean;
}

/**
 * A custom hook to manage the core logic of the rhythm game.
 * It handles state transitions, audio processing, game state updates,
 * and navigation.
 * @returns An object containing the game state and control functions.
 */
export function useGameLogic({
  songName,
  uploadedUrl,
  fileName,
  isMobile,
}: useGameLogicProps) {
  const [state, setState] = useState<GameStatus>("loading");
  const [performanceMode, setPerformanceMode] = useState(false);
  const [progress, setProgress] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [countdown, setCountdown] = useState(3);
  const [analysis, setAnalysis] = useState("");
  const router = useRouter();

  const audioProc = useRef<CoreAudioProcessor | null>(null);
  const game = useRef<GameState | null>(null);
  const player = useRef<MusicPlayer | null>(null);
  const countdownTimer = useRef<number | null>(null);

  useEffect(() => {
    audioProc.current = new CoreAudioProcessor();
    return () => {
      audioProc.current?.dispose();
    };
  }, []);

  useEffect(() => {
    if (songName) {
      startPreloaded(songName);
    } else if (uploadedUrl && fileName) {
      startUploaded(uploadedUrl, fileName);
    } else {
      router.push("/songs");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [songName, uploadedUrl, fileName]);

  useEffect(() => {
    if (state === "finished") {
      router.push(
        `/results?score=${score}&combo=${combo}&maxCombo=${maxCombo}&accuracy=${accuracy.toFixed(
          1
        )}`
      );
    }
  }, [state, score, combo, maxCombo, accuracy, router]);

  useEffect(() => {
    // Cleanup function to cancel animation frame when the component unmounts
    return () => {
      if (countdownTimer.current) {
        cancelAnimationFrame(countdownTimer.current);
      }
    };
  }, []);

  const startUploaded = async (url: string, name: string) => {
    setState("loading");
    setProgress(0);
    try {
      setAnalysis(`Analisando ${name}...`);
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

  const handleSongEnd = () => {
    setState("finished");
  };

  const startPreloaded = async (name: string) => {
    setState("loading");
    setProgress(0);
    try {
      setAnalysis(`Loading ${name}...`);
      const res = await fetch(`/musics/${name}.json`);
      const data = await res.json();
      setProgress(50);
      const noteData = isMobile ? data.mobile : data.desktop;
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
    } catch {
      router.push("/songs");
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
  };
}
