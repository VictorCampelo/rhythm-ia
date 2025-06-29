"use client";

import type React from "react";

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
  Headphones,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import GameCanvas from "./components/game-canvas";
import CoreAudioProcessor from "./lib/audio";
import { GameState } from "./lib/game-state";
import { MusicPlayer } from "./lib/music-player";

const PRELOADED_SONGS = [
  {
    name: "Funky Giraffe - Are You Ready for Me Baby",
    artist: "Funky Giraffe",
    title: "Are You Ready for Me Baby",
  },
  {
    name: "Gil Felix - Abraços e Beijo",
    artist: "Gil Felix",
    title: "Abraços e Beijo",
  },
  {
    name: "Ikoliks - Break It Down",
    artist: "Ikoliks",
    title: "Break It Down",
  },
  {
    name: "Itamar Haluts - Black Hole Blues",
    artist: "Itamar Haluts",
    title: "Black Hole Blues",
  },
  { name: "MooveKa - Time to Move", artist: "MooveKa", title: "Time to Move" },
  {
    name: "Noa Mazar - Sweatshirts",
    artist: "Noa Mazar",
    title: "Sweatshirts",
  },
  {
    name: "Skygaze - Kissing the Moon",
    artist: "Skygaze",
    title: "Kissing the Moon",
  },
  {
    name: "WEARETHEGOOD - Bad Girls",
    artist: "WEARETHEGOOD",
    title: "Bad Girls",
  },
];

// Component for the sidebar content
const GameSidebar: React.FC<{
  onFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onStartUploadedGame: () => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  audioFile: File | null;
  isMobile: boolean;
}> = ({
  onFileUpload,
  onStartUploadedGame,
  fileInputRef,
  audioFile,
  isMobile,
}) => (
  <div className="space-y-6">
    {/* Upload Section */}
    <Card className="p-4 sm:p-6 bg-black/40 backdrop-blur-xl border border-purple-500/30 rounded-2xl shadow-lg shadow-purple-500/10">
      <h3 className="font-bold text-lg mb-3 text-purple-200">Sua Música</h3>
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/mp3,audio/mpeg"
        onChange={onFileUpload}
        className="hidden"
      />
      <Button
        onClick={() => fileInputRef.current?.click()}
        variant="ghost"
        className="w-full border border-purple-500/50 hover:bg-purple-900/60 text-white rounded-lg text-sm sm:text-base py-3 sm:py-2"
      >
        <Upload className="w-4 h-4 mr-2" />
        Fazer Upload
      </Button>
      {audioFile && (
        <div className="text-center space-y-3 pt-3">
          <p className="text-xs sm:text-sm text-purple-300/80 break-all">
            {audioFile.name}
          </p>
          <Button
            onClick={onStartUploadedGame}
            size={isMobile ? "default" : "sm"}
            className="w-full bg-pink-600 hover:bg-pink-700 shadow-md shadow-pink-500/30 rounded-lg"
          >
            Analisar e Jogar
          </Button>
        </div>
      )}
    </Card>

    {/* How to Play Section */}
    <Card className="p-4 sm:p-6 bg-black/40 backdrop-blur-xl border border-purple-500/30 rounded-2xl shadow-lg shadow-purple-500/10">
      <h3 className="font-bold text-lg mb-3 text-purple-200">Como Jogar</h3>
      <div className="text-xs text-purple-200/90 space-y-2">
        <p>
          🎯 <strong>Sequência ideal:</strong> Clique na ordem (dourado =
          próximo)
        </p>
        <p>
          👁️ <strong>Aparição inteligente:</strong> Bolhas aparecem no momento
          certo
        </p>
        <p>
          ⚡ <strong>Clique individual:</strong> Apenas a bolha clicada
          desaparece
        </p>
        <p>
          🌈 <strong>Cores únicas:</strong> Cada grupo tem sua cor
        </p>
        <p>
          🎵 <strong>Densidade adaptativa:</strong> Menos poluição visual
        </p>
        <p className="pt-2 flex items-center gap-2">
          <Headphones className="w-4 h-4" />
          <span>
            <strong>Fones de ouvido</strong> recomendados para a melhor
            experiência!
          </span>
        </p>
      </div>
    </Card>
  </div>
);

export default function RhythmGame() {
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
        setScore(newScore);
        setCombo(newCombo);
        setMaxCombo((prevMax) => Math.max(prevMax, newCombo));
        setAccuracy(newAccuracy);
      };

      musicPlayerRef.current = new MusicPlayer(audioFile);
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
    setAnalysisInfo("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  useEffect(() => {
    const musicPlayer = musicPlayerRef.current;
    if (musicPlayer) {
      const handleSongEnd = () => {
        setGameState("finished");
      };
      musicPlayer.audio.addEventListener("ended", handleSongEnd);

      return () => {
        musicPlayer.audio.removeEventListener("ended", handleSongEnd);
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-gray-900 to-purple-950 text-white">
      <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-8">
        <div className="text-center mb-4 sm:mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-500">
            Rhythm Game Pro
          </h1>
          <div className="flex items-center justify-center gap-4 text-sm text-purple-300/80 flex-wrap">
            <div className="flex items-center gap-1">
              <Music className="w-4 h-4" />
              Cores Únicas por Grupo
            </div>
            <div className="flex items-center gap-1">
              <Eye className="w-4 h-4" />
              Aparição Inteligente
            </div>
            <div className="flex items-center gap-1">
              <Target className="w-4 h-4" />
              Clique Individual
            </div>
            <div className="flex items-center gap-1">
              <Zap className="w-4 h-4" />
              Penalidade Suave
            </div>
            {hasMounted && isMobile && (
              <div className="flex items-center gap-1">
                <Smartphone className="w-4 h-4" />
                Mobile Otimizado
              </div>
            )}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8">
          {/* Left Column (Main content: Song list or Game Canvas) */}
          <div className="md:col-span-2">
            {gameState === "menu" && (
              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-purple-300 mb-4">
                  Escolha uma música
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {PRELOADED_SONGS.map((song) => (
                    <Card
                      key={song.name}
                      className="p-4 bg-black/40 border border-purple-500/30 rounded-2xl
                                 hover:bg-purple-900/40 hover:shadow-lg hover:shadow-pink-500/20 hover:-translate-y-1 transition-all duration-300 cursor-pointer
                                 flex flex-col justify-between"
                      onClick={() => startPreloadedGame(song.name)}
                    >
                      <div>
                        <h3 className="text-lg font-bold text-white">
                          {song.title}
                        </h3>
                        <p className="text-sm text-purple-300/90">
                          {song.artist}
                        </p>
                      </div>
                      <div className="text-right mt-4">
                        <Play className="w-6 h-6 text-pink-400" />
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {gameState === "loading" && (
              <div className="h-full flex flex-col items-center justify-center">
                <p className="mb-4 text-xl font-semibold animate-pulse text-purple-300">
                  {analysisInfo || "Carregando música..."}
                </p>
                <Progress
                  value={loadingProgress}
                  className="w-2/3 mx-auto bg-black/20 [&>*]:bg-pink-500"
                />
              </div>
            )}

            {(gameState === "playing" ||
              gameState === "paused" ||
              gameState === "finished" ||
              gameState === "countdown") && (
              <div className="relative">
                {gameState === "countdown" && (
                  <div className="absolute inset-0 bg-black/70 flex items-center justify-center z-20 rounded-2xl">
                    <div className="text-6xl font-bold text-white animate-ping-once">
                      {countdown > 0 ? countdown : "GO!"}
                    </div>
                  </div>
                )}
                <GameCanvas
                  gameState={gameStateRef.current}
                  musicPlayer={musicPlayerRef.current}
                  isPlaying={gameState === "playing"}
                  isMobile={isMobile}
                  combo={combo}
                />
              </div>
            )}
          </div>

          {/* Right Column (Sidebar: Controls, Score, Info) */}
          <div className="md:col-span-1">
            {gameState === "menu" && (
              <GameSidebar
                onFileUpload={handleFileUpload}
                onStartUploadedGame={startUploadedGame}
                fileInputRef={fileInputRef}
                audioFile={audioFile}
                isMobile={isMobile}
              />
            )}

            {(gameState === "playing" ||
              gameState === "paused" ||
              gameState === "finished" ||
              gameState === "countdown") && (
              <div className="space-y-4">
                <Card className="p-3 sm:p-4 bg-black/40 backdrop-blur-xl border border-purple-500/30 rounded-2xl">
                  <h3 className="font-bold text-lg mb-2 text-purple-200">
                    Placar
                  </h3>
                  <div className="text-2xl sm:text-3xl font-bold text-cyan-400 mb-2">
                    {score.toLocaleString()}
                  </div>
                  <div className="flex justify-between text-sm text-purple-200/90">
                    <span>Combo</span>
                    <span className="font-semibold">{combo}x</span>
                  </div>
                  <div className="flex justify-between text-sm text-purple-200/90">
                    <span>Max Combo</span>
                    <span className="font-semibold">{maxCombo}x</span>
                  </div>
                  <div className="flex justify-between text-sm text-purple-200/90">
                    <span>Precisão</span>
                    <span className="font-semibold">
                      {accuracy.toFixed(2)}%
                    </span>
                  </div>
                </Card>

                {/* Desktop Controls */}
                <Card className="p-3 sm:p-4 bg-black/40 backdrop-blur-xl border border-purple-500/30 rounded-2xl hidden md:block">
                  <h3 className="font-bold text-lg mb-2 text-purple-200">
                    Controles
                  </h3>
                  <div className="flex flex-col gap-2">
                    <Button
                      onClick={togglePause}
                      className="w-full bg-purple-600 hover:bg-purple-700"
                      disabled={
                        gameState !== "playing" && gameState !== "paused"
                      }
                    >
                      {gameState === "playing" ? (
                        <Pause className="w-4 h-4 mr-2" />
                      ) : (
                        <Play className="w-4 h-4 mr-2" />
                      )}
                      {gameState === "playing" ? "Pausar" : "Continuar"}
                    </Button>
                    <Button
                      onClick={handleRestart}
                      className="w-full bg-cyan-600 hover:bg-cyan-700"
                      disabled={gameState === "countdown"}
                    >
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Reiniciar
                    </Button>
                    <Button
                      onClick={resetGame}
                      variant="outline"
                      className="w-full border-pink-500/80 text-pink-400 hover:bg-pink-900/50 hover:text-pink-300"
                      disabled={gameState === "countdown"}
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Nova Música
                    </Button>
                  </div>
                </Card>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Controls - only visible when game is active */}
        {(gameState === "playing" ||
          gameState === "paused" ||
          gameState === "finished") && (
          <div className="md:hidden fixed bottom-0 left-0 right-0 bg-gray-950/80 backdrop-blur-lg p-3 border-t border-purple-500/20 shadow-lg">
            <div className="flex justify-around items-center gap-2">
              <Button
                onClick={togglePause}
                className="flex-1 bg-purple-600 hover:bg-purple-700"
                disabled={gameState !== "playing" && gameState !== "paused"}
                size="lg"
              >
                {gameState === "playing" ? (
                  <Pause className="w-5 h-5" />
                ) : (
                  <Play className="w-5 h-5" />
                )}
              </Button>
              <Button
                onClick={handleRestart}
                className="flex-1 bg-cyan-600 hover:bg-cyan-700"
                size="lg"
              >
                <RotateCcw className="w-5 h-5" />
              </Button>
              <Button
                onClick={resetGame}
                className="flex-1 bg-pink-800 hover:bg-pink-700"
                size="lg"
              >
                <Upload className="w-5 h-5" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
