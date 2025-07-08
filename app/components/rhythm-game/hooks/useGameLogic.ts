import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import CoreAudioProcessor from "../../../lib/audio";
import { GameState } from "../../../lib/game-processing/game-state";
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

  const songId = params.get("songId");
  const musicUrl = params.get("musicUrl");
  const jsonUrl = params.get("jsonUrl");
  const artworkUrl = params.get("imageUrl");
  const songTitle = params.get("title");
  const uploadedUrl = params.get("uploadedUrl");
  const fileName = params.get("fileName");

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
  const challengeToken = useRef<string | null>(null);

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
    if (songId && musicUrl && jsonUrl) {
      startPreloaded(songId, musicUrl, jsonUrl, artworkUrl);
    } else if (uploadedUrl && fileName) {
      startUploaded(uploadedUrl, fileName);
    } else if (gameSession.file && gameSession.noteData) {
      startFromSession();
    } else {
      router.push("/songs");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [songId, musicUrl, jsonUrl, artworkUrl, uploadedUrl, fileName]);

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

      if (songTitle) {
        params.set("songName", songTitle);
      } else if (lastFileName.current) {
        params.set("uploaded", "true");
      }

      router.push(`/results?${params.toString()}`);
    }
  }, [state, score, combo, maxCombo, accuracy, router, songTitle]);

  const startFromSession = async () => {
    setState("loading");
    if (!gameSession.file || !gameSession.noteData) {
      router.push("/songs?error=No session data found. Please select a song.");
      return;
    }

    try {
      setAnalysis(`Recarregando ${gameSession.file.name}...`);
      lastFileName.current = gameSession.file.name;

      // await fetchChallengeToken("uploaded-session");

      // if (!challengeToken.current) {
      //   throw new Error("Could not retrieve challenge token.");
      // }
      game.current = new GameState(
        gameSession.noteData,
        isMobile,
        challengeToken.current || ""
      );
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

      await fetchChallengeToken(name, true);
      if (!challengeToken.current) {
        throw new Error("Could not retrieve challenge token for uploaded file.");
      }

      game.current = new GameState(
        noteData,
        isMobile,
        challengeToken.current || ""
      );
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
        if (!challengeToken.current) {
          console.error("Cannot save game result without a challenge token.");
          router.push("/songs?error=Missing challenge token. Cannot save score.");
          return;
        }

        const gameStats = game.current.getHitStats();
        const duration = player.current.getDuration();
        const deviceInfo = getDeviceInfo();
        const resultHash = game.current.getResultHash();

        const {
          score: finalScore,
          accuracy: finalAccuracy,
          maxCombo: finalMaxCombo,
        } = game.current.getFinalStats();

        const currentSongName =
          songTitle || lastFileName.current || "Unknown Song";

        const gameResultData = {
          songId: songId || `uploaded-${Date.now()}`,
          songName: currentSongName,
          score: finalScore,
          accuracy: finalAccuracy,
          maxCombo: finalMaxCombo,
          notes: {
            total: game.current.getTotalNotes(),
            perfect: gameStats.perfect,
            good: gameStats.good,
            miss: gameStats.miss,
            ok: gameStats.ok || 0,
            early: gameStats.early || 0,
          },
          duration: Math.round(duration),
          difficulty: isMobile ? "mobile" : "desktop",
          playedAt: new Date(),
          deviceInfo: {
            ...deviceInfo,
            isMobile: isMobile,
          },
          resultHash: resultHash,
          challengeToken: challengeToken.current,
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

      if (songTitle) {
        params.set("songName", songTitle);
      } else if (lastFileName.current) {
        params.set("uploaded", "true");
      }
      router.push(`/results?${params.toString()}`);
    }
    setState("finished");
  };

  const startPreloaded = async (
    songId: string,
    musicUrl: string,
    jsonUrl: string,
    artworkUrl: string | null
  ) => {
    setState("loading");
    setProgress(0);
    try {
      setAnalysis(`Loading ${songTitle}...`);
      await new Promise((resolve) => setTimeout(resolve, 500));
      setProgress(20);

      await fetchChallengeToken(songId, false);

      if (!challengeToken.current) {
        throw new Error("Could not retrieve challenge token.");
      }

      setAnalysis("Carregando dados da música...");

      const res = await fetch(jsonUrl);
      if (!res.ok) {
        throw new Error(
          `Failed to load song data: ${res.status} ${res.statusText}`
        );
      }
      const data = await res.json();
      setProgress(50);

      const noteData = isMobile ? data.mobile : data.desktop;

      if (!noteData || !Array.isArray(noteData) || noteData.length === 0) {
        throw new Error(
          `No valid note data found for ${
            isMobile ? "mobile" : "desktop"
          } in ${songTitle}.json`
        );
      }

      gameSession.file = null;
      gameSession.noteData = noteData;
      gameSession.artworkUrl = artworkUrl;

      game.current = new GameState(
        noteData,
        isMobile,
        challengeToken.current || ""
      );
      game.current.onScoreUpdate = (s, c, a) => {
        setScore(s);
        setCombo(c);
        setMaxCombo((m) => Math.max(m, c));
        setAccuracy(a);
      };
      player.current = new MusicPlayer(musicUrl, handleSongEnd);
      await player.current.load();
      setProgress(100);
      startCountdown();
    } catch (e) {
      console.error("Error processing preloaded file:", e);
      const errorMessage = e instanceof Error ? e.message : String(e);
      router.push(`/songs?error=${encodeURIComponent(errorMessage)}`);
    }
  };

  const fetchChallengeToken = async (songId: string, isUploaded: boolean) => {
    try {
      const response = await fetch("/api/game-challenge", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ songId, isUploaded }),
      });

      if (!response.ok) {
        throw new Error("Failed to get challenge token");
      }
      const data = await response.json();
      challengeToken.current = data.challengeToken;
    } catch (error) {
      console.error("Failed to fetch challenge token", error);
      challengeToken.current = null;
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
    player.current.seek(0);
    player.current.play();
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
