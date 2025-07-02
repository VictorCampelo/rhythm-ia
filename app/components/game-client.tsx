"use client";

import type React from "react";
import { useSession } from "next-auth/react";
import { useState, useRef, useEffect } from "react";
import {
  Upload,
  Play,
  Pause,
  RotateCcw,
  Smartphone,
  Music,
  Target,
  Zap,
  Eye,
} from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Card } from "@/app/components/ui/card";
import { Progress } from "@/app/components/ui/progress";
import GameCanvas from "./game-canvas";
import CoreAudioProcessor from "../lib/audio";
import { GameState } from "../lib/game-state";
import { MusicPlayer } from "../lib/music-player";
import { useGameResults } from "../../hooks/useGameResults";
import { getDeviceInfo } from "../lib/utils/device-detection";

interface PreloadedSong {
  name: string;
  artist: string;
}

interface GameClientProps {
  preloadedSongs: PreloadedSong[];
}

export default function GameClient({ preloadedSongs }: GameClientProps) {
  const { data: session } = useSession();
  const { saveGameResult } = useGameResults();
  const [gameState, setGameState] = useState<
    "menu" | "loading" | "countdown" | "playing" | "paused" | "finished"
  >("menu");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [isMobile, setIsMobile] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);
  const [analysisInfo, setAnalysisInfo] = useState<string>("");
  const [countdown, setCountdown] = useState(3);
  const [comboBroke, setComboBroke] = useState(false);
  const [currentSongName, setCurrentSongName] = useState<string | null>(null);
  const [finalStats, setFinalStats] = useState({
    perfect: 0,
    good: 0,
    ok: 0,
    early: 0,
    miss: 0,
  });

  const audioProcessorRef = useRef<CoreAudioProcessor | null>(null);
  const gameStateRef = useRef<GameState | null>(null);
  const musicPlayerRef = useRef<MusicPlayer | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setHasMounted(true);
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768 || "ontouchstart" in window);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith("audio/")) {
      setAudioFile(file);
    } else {
      setAudioFile(null);
    }
  };

  const handleSongEnd = async () => {
    setGameState("finished");

    if (session?.user?.email && gameStateRef.current && musicPlayerRef.current) {
      try {
        const gameStats = gameStateRef.current.getHitStats();
        const duration = musicPlayerRef.current.getDuration();
        const deviceInfo = getDeviceInfo();

        const resultSongName = currentSongName || audioFile?.name || "Unknown Song";
        const songId = currentSongName || (audioFile ? `uploaded-${Date.now()}` : "unknown");

        const gameResultData = {
          songId,
          songName: resultSongName,
          score,
          accuracy,
          maxCombo,
          perfectHits: gameStats.perfect,
          goodHits: gameStats.good,
          missedHits: gameStats.miss,
          duration: Math.round(duration),
          difficulty: isMobile ? "mobile" : "desktop",
          playedAt: new Date(),
          platform: deviceInfo.platform,
          screenResolution: deviceInfo.screenResolution,
          viewportSize: deviceInfo.viewportSize,
          userAgent: deviceInfo.userAgent,
          deviceType: deviceInfo.deviceType
        };

        await saveGameResult(gameResultData);
      } catch (error) {
        console.error("Error saving game result:", error);
      }
    }
  };

  const startUploadedGame = async () => {
    if (!audioFile) return;

    setGameState("loading");
    setLoadingProgress(0);

    try {
      audioProcessorRef.current = new CoreAudioProcessor();
      const onsetData = await audioProcessorRef.current.processAudio(
        audioFile,
        (progress: number) => setLoadingProgress(progress)
      );

      const totalNotes = onsetData.length;
      setAnalysisInfo(`${totalNotes} notas encontradas. Preparando...`);

      gameStateRef.current = new GameState(onsetData, isMobile);
      gameStateRef.current.onScoreUpdate = (
        newScore,
        newCombo,
        newAccuracy
      ) => {
        if (combo > 0 && newCombo === 0) {
          setComboBroke(true);
          setTimeout(() => setComboBroke(false), 400);
        }
        setScore(newScore);
        setCombo(newCombo);
        setMaxCombo((prevMax) => Math.max(prevMax, newCombo));
        setAccuracy(newAccuracy);
      };

      musicPlayerRef.current = new MusicPlayer(audioFile.name, handleSongEnd);
      await musicPlayerRef.current.load();
      setLoadingProgress(100);

      // Start Countdown
      setGameState("countdown");
      let count = 3;
      setCountdown(count);
      const countdownInterval = setInterval(() => {
        count--;
        setCountdown(count);
        if (count === 0) {
          clearInterval(countdownInterval);
          // Use an async IIFE to handle the async play method
          (async () => {
            if (musicPlayerRef.current) {
              await musicPlayerRef.current.play();
              setGameState("playing");
            }
          })();
        }
      }, 1000);
    } catch (error) {
      console.error("Error starting uploaded game:", error);
      setGameState("menu");
    }
  };

  const startPreloadedGame = async (songName: string) => {
    setGameState("loading");
    setLoadingProgress(0); // Reset progress
    setCurrentSongName(songName);

    try {
      // 1. Fetch the pre-processed data
      setAnalysisInfo(`Loading ${songName}...`);
      const response = await fetch(`/musics/${songName}.json`);
      if (!response.ok) {
        throw new Error(`Failed to load music data for ${songName}`);
      }
      const data = await response.json();
      setLoadingProgress(50); // Simulate progress

      // 2. Initialize GameState
      const noteData = isMobile ? data.mobile : data.desktop;
      gameStateRef.current = new GameState(noteData, isMobile);
      gameStateRef.current.onScoreUpdate = (
        newScore,
        newCombo,
        newAccuracy
      ) => {
        if (combo > 0 && newCombo === 0) {
          setComboBroke(true);
          setTimeout(() => setComboBroke(false), 400);
        }
        setScore(newScore);
        setCombo(newCombo);
        setMaxCombo((prevMax) => Math.max(prevMax, newCombo));
        setAccuracy(newAccuracy);
      };

      const totalNotes = noteData.length;
      setAnalysisInfo(`${totalNotes} notes loaded for ${songName}`);

      // 3. Initialize MusicPlayer
      const audioUrl = `/musics/${songName}.mp3`;
      musicPlayerRef.current = new MusicPlayer(audioUrl);
      await musicPlayerRef.current.load();
      setLoadingProgress(100);

      // 4. Start countdown
      setGameState("countdown");
      let count = 3;
      setCountdown(count);
      const countdownInterval = setInterval(() => {
        count--;
        setCountdown(count);
        if (count === 0) {
          clearInterval(countdownInterval);
          // Use an async IIFE to handle the async play method
          (async () => {
            if (musicPlayerRef.current) {
              await musicPlayerRef.current.play();
              setGameState("playing");
            }
          })();
        }
      }, 1000);
    } catch (error) {
      console.error("Error starting preloaded game:", error);
      setAnalysisInfo(
        `Error: ${error instanceof Error ? error.message : "Unknown error"}`
      );
      setGameState("menu"); // Go back to menu on error
    }
  };

  const togglePause = () => {
    if (
      !musicPlayerRef.current ||
      !gameStateRef.current ||
      gameState === "finished"
    )
      return;

    if (gameState === "playing") {
      musicPlayerRef.current.pause();
      gameStateRef.current.pause();
      setGameState("paused");
    } else if (gameState === "paused") {
      musicPlayerRef.current.play();
      gameStateRef.current.resume();
      setGameState("playing");
    }
  };

  const handleRestart = () => {
    if (!musicPlayerRef.current || !gameStateRef.current) return;

    gameStateRef.current.reset();
    musicPlayerRef.current.restart();

    // Reseta score e combo, mas mantém o high score (maxCombo)
    setScore(0);
    setCombo(0);
    setAccuracy(100);

    setGameState("playing");
  };

  const resetGame = () => {
    if (musicPlayerRef.current) {
      musicPlayerRef.current.stop();
    }
    if (gameStateRef.current) {
      gameStateRef.current.reset();
    }
    setGameState("menu");
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setAccuracy(100);
    setAudioFile(null);
    setCurrentSongName(null);
    setAnalysisInfo("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  useEffect(() => {
    const musicPlayer = musicPlayerRef.current;
    if (gameState === "finished" && gameStateRef.current) {
      const stats = gameStateRef.current.getHitStats();
      setFinalStats(stats);

      // This part is an assumption as there is no navigation logic from here.
      // If navigation to a results page is intended, it should be done here,
      // passing the final stats.
      // For now, I'm just setting the final stats to state.
    }

    if (musicPlayer) {
      const handleSongEnd = () => {
        setGameState("finished");
      };
      musicPlayer.onEndedCallback = handleSongEnd;

      return () => {
        musicPlayer.onEndedCallback = null;
      };
    }
  }, [gameState]);

  useEffect(() => {
    return () => {
      if (musicPlayerRef.current) {
        musicPlayerRef.current.stop();
      }
    };
  }, []);

  const renderInGameUI = () => {
    const isGameActive = gameState === "playing" || gameState === "paused";

    if (!isGameActive) return null;

    const comboBreakClass = comboBroke ? "animate-shake text-red-500" : "";

    return (
      <>
        {/* Placar Superior */}
        <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-start text-white z-20 pointer-events-none">
          <Card className="bg-black/40 border-white/20 p-3 pointer-events-auto">
            <h3 className="text-lg font-bold text-blue-300">SCORE</h3>
            <p className="text-2xl font-mono tracking-wider">
              {score.toLocaleString()}
            </p>
          </Card>
          <div className="text-right">
            <Card
              className={`bg-black/40 border-white/20 p-3 mb-2 pointer-events-auto transition-all duration-200 ${
                comboBroke ? "border-red-500 scale-110" : ""
              }`}
            >
              <h3
                className={`text-lg font-bold text-yellow-300 ${comboBreakClass}`}
              >
                COMBO
              </h3>
              <p
                className={`text-2xl font-mono tracking-wider ${comboBreakClass}`}
              >
                {combo}
              </p>
            </Card>
            <Card className="bg-black/40 border-white/20 p-2 text-sm pointer-events-auto">
              <h3 className="font-bold text-purple-300">Precisão</h3>
              <p className="font-mono tracking-wider">{accuracy.toFixed(2)}%</p>
            </Card>
          </div>
        </div>

        {/* Controles do Jogo */}
        <div className="absolute bottom-4 right-4 z-20 space-x-2 hidden md:block">
          <Button
            onClick={togglePause}
            variant="outline"
            size="lg"
            className="bg-black/50 border-white/30"
          >
            {gameState === "playing" ? <Pause /> : <Play />}
          </Button>
          <Button
            onClick={handleRestart}
            variant="outline"
            size="lg"
            className="bg-black/50 border-white/30"
          >
            <RotateCcw />
          </Button>
        </div>

        {/* Barra de Controle Inferior para Mobile */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-black/50 backdrop-blur-sm p-2 z-30 flex justify-around items-center border-t border-white/20">
          <Button
            onClick={togglePause}
            variant="ghost"
            size="lg"
            className="text-white w-1/2"
          >
            {gameState === "playing" ? <Pause size={32} /> : <Play size={32} />}
          </Button>
          <div className="w-px h-10 bg-white/20"></div>
          <Button
            onClick={handleRestart}
            variant="ghost"
            size="lg"
            className="text-white w-1/2"
          >
            <RotateCcw size={32} />
          </Button>
        </div>
      </>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white flex flex-col">
      {/* Header Fixo */}
      <header className="text-center py-4 px-4 shrink-0">
        <h1
          className="text-3xl sm:text-4xl font-bold text-white cursor-pointer"
          onClick={resetGame}
        >
          Rhytfy
        </h1>
        {gameState === "menu" && (
          <div className="flex items-center justify-center gap-4 text-sm text-gray-400 flex-wrap mt-2">
            <div className="flex items-center gap-1">
              <Music className="w-4 h-4" />
              Cores Únicas
            </div>
            <div className="flex items-center gap-1">
              <Eye className="w-4 h-4" />
              Feedback Visual
            </div>
            <div className="flex items-center gap-1">
              <Target className="w-4 h-4" />
              Ondas de Choque
            </div>
            {hasMounted && isMobile && (
              <div className="flex items-center gap-1 text-green-400">
                <Smartphone className="w-4 h-4" />
                Otimizado para Mobile
              </div>
            )}
          </div>
        )}
      </header>

      {/* Área Principal Dinâmica */}
      <main className="flex-grow flex flex-col items-center justify-center relative">
        <div className="w-full h-full flex items-center justify-center p-0 md:p-4 relative">
          {/* Menu Principal - Só mostra se o estado for 'menu' */}
          {gameState === "menu" && (
            <div className="w-full max-w-2xl text-center">
              <h2 className="text-2xl font-semibold mb-4 text-blue-200">
                Selecione uma Música
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                {preloadedSongs.map((song) => (
                  <Button
                    key={song.name}
                    onClick={() => startPreloadedGame(song.name)}
                    variant="outline"
                    className="h-16 text-lg bg-black/20 border-white/20 hover:bg-blue-800/40 transition-all duration-300"
                  >
                    <div>
                      <p className="font-bold">{song.name}</p>
                      <p className="text-sm text-gray-400">{song.artist}</p>
                    </div>
                  </Button>
                ))}
              </div>
              <div className="flex items-center justify-center gap-4">
                <div className="flex-grow border-t border-gray-600"></div>
                <span className="text-gray-400">OU</span>
                <div className="flex-grow border-t border-gray-600"></div>
              </div>
              <Button
                onClick={() => fileInputRef.current?.click()}
                variant="default"
                className="mt-6 w-full max-w-md h-16 text-lg bg-green-600 hover:bg-green-700"
              >
                <Upload className="mr-2" /> Envie seu próprio MP3
              </Button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="audio/mpeg"
                className="hidden"
              />
              {audioFile && (
                <div className="mt-4">
                  <p>Selecionado: {audioFile.name}</p>
                  <Button onClick={startUploadedGame} className="mt-2">
                    <Play className="mr-2" />
                    Começar
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Canvas e Overlays do Jogo - Mostra em qualquer estado que não seja 'menu' */}
          {gameState !== "menu" && (
            <div className="relative w-full h-full">
              <GameCanvas
                gameState={gameStateRef.current}
                musicPlayer={musicPlayerRef.current}
                isPlaying={gameState === "playing"}
                isMobile={isMobile}
                combo={combo}
              />

              {gameState === "loading" && (
                <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center z-50">
                  <p className="mb-2 text-lg animate-pulse">
                    {analysisInfo || "Carregando música..."}
                  </p>
                  <Progress value={loadingProgress} className="w-1/2 mx-auto" />
                </div>
              )}

              {gameState === "countdown" && (
                <div className="absolute inset-0 bg-black/70 flex items-center justify-center z-50">
                  <p
                    className="text-9xl font-bold animate-out-slow"
                    style={{ animationName: "scale-down-fade-out" }}
                  >
                    {countdown}
                  </p>
                </div>
              )}

              {/* Tela de Fim de Jogo */}
              {gameState === "finished" && (
                <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-50 transition-opacity duration-500">
                  <Card className="bg-slate-800/70 border-white/20 p-6 md:p-8 text-center w-11/12 max-w-2xl">
                    <h2 className="text-4xl font-bold text-yellow-400 mb-4">
                      Música Finalizada!
                    </h2>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-4 text-left mb-6 bg-black/20 p-4 rounded-lg">
                      {/* Coluna 1 */}
                      <div>
                        <p className="text-lg md:text-xl text-blue-300">
                          Pontuação Final
                        </p>
                        <p className="text-2xl md:text-3xl font-mono">
                          {score.toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-lg md:text-xl text-yellow-300">
                          Combo Máximo
                        </p>
                        <p className="text-2xl md:text-3xl font-mono">
                          {maxCombo}
                        </p>
                      </div>
                      <div>
                        <p className="text-lg md:text-xl text-purple-300">
                          Precisão
                        </p>
                        <p className="text-2xl md:text-3xl font-mono">
                          {accuracy.toFixed(2)}%
                        </p>
                      </div>
                      {/* Coluna 2 */}
                      <div className="border-t border-white/10 pt-4 md:border-none md:pt-0">
                        <p className="text-base font-semibold text-green-400">
                          Perfeito
                        </p>
                        <p className="text-xl font-mono">
                          {finalStats.perfect}
                        </p>
                      </div>
                      <div>
                        <p className="text-base font-semibold text-cyan-400">
                          Bom
                        </p>
                        <p className="text-xl font-mono">{finalStats.good}</p>
                      </div>
                      <div>
                        <p className="text-base font-semibold text-orange-400">
                          Ok
                        </p>
                        <p className="text-xl font-mono">{finalStats.ok}</p>
                      </div>
                      {/* Coluna 3 */}
                      <div className="border-t border-white/10 pt-4 md:border-none md:pt-0">
                        <p className="text-base font-semibold text-red-500">
                          Erros
                        </p>
                        <p className="text-xl font-mono">{finalStats.miss}</p>
                      </div>
                      <div className="md:col-span-2">
                        <p className="text-base font-semibold text-yellow-600">
                          Fora de Sequência
                        </p>
                        <p className="text-xl font-mono">{finalStats.early}</p>
                      </div>
                    </div>

                    <Button
                      onClick={resetGame}
                      size="lg"
                      className="w-full mt-2"
                    >
                      <RotateCcw className="mr-2" /> Voltar ao Menu
                    </Button>
                  </Card>
                </div>
              )}

              {/* Renderiza placar e controles se o jogo estiver ativo */}
              {renderInGameUI()}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
