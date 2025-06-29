"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Pause,
  Play,
  RotateCcw,
  Upload,
  Music,
  Target,
  Headphones,
  Volume2,
  Star,
  Trophy,
  Flame,
  Award,
} from "lucide-react";
import GameCanvas from "./game-canvas";
import GameSidebar from "./game-sidebar";
import CoreAudioProcessor from "../lib/audio";
import { GameState } from "../lib/game-state";
import { MusicPlayer } from "../lib/music-player";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { PRELOADED_SONGS } from "../constants/songs";
import SongSelection from "./SongSelection";
import ScoreDisplay from "./ScoreDisplay";

export default function RhythmGame() {
  const [state, setState] = useState<
    "menu" | "loading" | "countdown" | "playing" | "paused" | "finished"
  >("menu");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const router = useRouter();
  const [isMobile, setIsMobile] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [analysis, setAnalysis] = useState("");

  const audioProc = useRef<CoreAudioProcessor | null>(null);
  const game = useRef<GameState | null>(null);
  const player = useRef<MusicPlayer | null>(null);
  const fileInput = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const check = () =>
      setIsMobile(window.innerWidth < 768 || "ontouchstart" in window);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    if (state === "finished") {
      router.push(
        `/results?score=${score}&combo=${combo}&maxCombo=${maxCombo}&accuracy=${accuracy.toFixed(
          1
        )}`
      );
    }
  }, [state, score, combo, maxCombo, accuracy, router]);

  const startUploaded = async () => {
    if (!audioFile) return;
    setState("loading");
    setProgress(0);
    try {
      audioProc.current = new CoreAudioProcessor();
      const onsets = await audioProc.current.processAudio(audioFile, (p) =>
        setProgress(p)
      );
      setAnalysis(`${onsets.length} notas encontradas. Preparando...`);
      game.current = new GameState(onsets, isMobile);
      game.current.onScoreUpdate = (s, c, a) => {
        setScore(s);
        setCombo(c);
        setMaxCombo((m) => Math.max(m, c));
        setAccuracy(a);
      };
      player.current = new MusicPlayer(audioFile);
      await player.current.load();
      setProgress(100);
      startCountdown();
    } catch {
      setState("menu");
    }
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
      player.current = new MusicPlayer(`/musics/${name}.mp3`);
      await player.current.load();
      setProgress(100);
      startCountdown();
    } catch {
      setState("menu");
    }
  };

  const startCountdown = () => {
    setState("countdown");
    let c = 3;
    setCountdown(c);
    const int = setInterval(() => {
      c--;
      setCountdown(c);
      if (c === 0) {
        clearInterval(int);
        (async () => {
          await player.current?.play();
          setState("playing");
        })();
      }
    }, 1000);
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
    player.current?.stop();
    game.current?.reset();
    setState("menu");
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setAccuracy(100);
    setAudioFile(null);
    setAnalysis("");
    if (fileInput.current) fileInput.current.value = "";
  };

  const onFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    f && f.type.startsWith("audio/") ? setAudioFile(f) : setAudioFile(null);
  };

  const renderContent = () => {
    switch (state) {
      case "menu":
        return (
          <SongSelection
            onStartPreloaded={startPreloaded}
            onFileUpload={onFileUpload}
            onStartUploadedGame={startUploaded}
            fileInputRef={fileInput}
            audioFile={audioFile}
            isMobile={isMobile}
          />
        );
      case "loading":
        return (
          <div className="relative flex h-96 flex-col items-center justify-center space-y-8 text-white overflow-hidden">
            {/* Background glow effects */}
            <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-pink-900/10 to-orange-900/20 animate-pulse"></div>
            <div className="absolute top-10 left-10 w-32 h-32 bg-purple-500/20 rounded-full blur-3xl animate-bounce"></div>
            <div className="absolute bottom-10 right-10 w-40 h-40 bg-pink-500/20 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
            
            {/* Audio visualizer bars */}
            <div className="relative z-10 flex items-end justify-center gap-2 h-20">
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="w-3 bg-gradient-to-t from-purple-600 via-pink-500 to-orange-400 animate-wave rounded-full shadow-lg"
                  style={{
                    animationDelay: `${i * 0.15}s`,
                    height: `${20 + (i % 3) * 20}px`,
                  }}
                ></div>
              ))}
            </div>
            
            {/* Loading text */}
            <div className="relative z-10 text-center space-y-3">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Music className="w-6 h-6 text-purple-400 animate-spin" />
                <p className="text-2xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent">
                  {analysis || "Analisando música..."}
                </p>
                <Headphones className="w-6 h-6 text-pink-400 animate-bounce" />
              </div>
              <p className="text-gray-300 animate-pulse">Preparando o palco para você arrasar! 🎵</p>
            </div>
            
            {/* Progress bar */}
            <div className="relative z-10 w-80 max-w-full px-4">
              <div className="relative h-3 bg-gray-800 rounded-full overflow-hidden shadow-inner">
                <div 
                  className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 transition-all duration-300 ease-out rounded-full shadow-lg"
                  style={{ width: `${progress}%` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent animate-pulse"></div>
                </div>
              </div>
              <div className="mt-3 flex justify-between text-sm">
                <span className="text-purple-300 font-semibold">{progress}%</span>
                <span className="text-gray-300">
                  {progress < 50 ? "🎵 Processando áudio..." : "🚀 Quase pronto!"}
                </span>
              </div>
            </div>
          </div>
        );
      case "countdown":
      case "playing":
      case "paused":
      case "finished":
        return (
          <div className="flex h-full flex-col gap-4">
            <div className="relative flex-1 overflow-hidden rounded-lg border border-gray-700 bg-gray-800">
              {state === "countdown" && (
                <div className="absolute inset-0 z-20 flex items-center justify-center bg-gradient-to-br from-gray-900/98 via-purple-900/95 to-gray-900/98 backdrop-blur-sm">
                  {/* Background effects */}
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-600/10 via-pink-600/5 to-orange-600/10 animate-pulse"></div>
                  <div className="absolute top-20 left-20 w-32 h-32 bg-purple-500/20 rounded-full blur-3xl animate-ping"></div>
                  <div className="absolute bottom-20 right-20 w-40 h-40 bg-pink-500/20 rounded-full blur-3xl animate-ping" style={{animationDelay: '0.5s'}}></div>
                  
                  <div className="relative z-10 text-center text-white">
                    <div className="mb-6 text-8xl sm:text-9xl font-bold">
                      {countdown > 0 ? (
                        <span className="bg-gradient-to-br from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent animate-bounce drop-shadow-2xl">
                          {countdown}
                        </span>
                      ) : (
                        <div className="flex items-center justify-center gap-4">
                          <span className="animate-spin text-6xl">🎵</span>
                          <span className="bg-gradient-to-br from-green-400 via-blue-400 to-purple-400 bg-clip-text text-transparent animate-pulse text-6xl font-black">
                            GO!
                          </span>
                          <span className="animate-bounce text-6xl">🚀</span>
                        </div>
                      )}
                    </div>
                    {countdown === 0 ? (
                      <p className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent animate-pulse">
                        Vamos arrasar! 🔥
                      </p>
                    ) : (
                      <p className="text-lg sm:text-xl text-gray-300 animate-pulse">
                        Prepare-se... ⚡
                      </p>
                    )}
                  </div>
                </div>
              )}
              <GameCanvas
                gameState={game.current}
                musicPlayer={player.current}
                isPlaying={state === "playing"}
                isMobile={isMobile}
                combo={combo}
              />
            </div>
            <div className="shrink-0">
              <ScoreDisplay
                score={score}
                combo={combo}
                maxCombo={maxCombo}
                accuracy={accuracy}
              />
            </div>
          </div>
        );
    }
  };

  return (
    <>
      <style>{`
        @keyframes wave {
          0%, 100% { transform: scaleY(0.5); }
          50% { transform: scaleY(1.5); }
        }
        .animate-wave {
          animation: wave 1s infinite ease-in-out;
        }
      `}</style>
      <div className="flex h-screen flex-col bg-gradient-to-br from-slate-900 to-gray-900 text-white">
        <div className="container mx-auto w-full max-w-7xl flex-1 px-4 py-4 lg:py-8">
          <div className="flex h-full flex-col">
            {/* Header */}
            <header className="mb-4 rounded-2xl bg-black/20 p-4 text-center backdrop-blur-sm lg:mb-8">
              <div className="mb-2 flex items-center justify-center gap-3">
                <Music className="h-7 w-7 text-purple-400" />
                <h1 className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-3xl font-bold text-transparent md:text-4xl">
                  BeatSync
                </h1>
                <Headphones className="h-7 w-7 text-purple-400" />
              </div>
              <p className="hidden text-sm text-gray-300 sm:block lg:text-base">
                Rhythm Game - Sinta o beat e domine o ritmo
              </p>
            </header>

            <div
              className={`flex-1 ${
                ["playing", "paused", "finished"].includes(state) ? "" : "h-full"
              }`}
            >
              {renderContent()}
            </div>
          </div>
        </div>

        {/* Mobile Controls */}
        {["playing", "paused", "finished"].includes(state) && (
          <div className="w-full shrink-0 border-t border-gray-700/50 bg-gradient-to-r from-gray-900/95 via-gray-800/95 to-gray-900/95 p-4 backdrop-blur-xl lg:hidden">
            {/* Glow effect at top */}
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent"></div>
            
            <div className="mx-auto flex max-w-sm justify-center gap-3">
              <Button
                onClick={togglePause}
                className="group relative flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 border-0 rounded-xl py-3 transition-all duration-300 hover:scale-105 transform-gpu shadow-lg hover:shadow-2xl hover:shadow-purple-500/25"
                disabled={!["playing", "paused"].includes(state)}
              >
                <span className="absolute inset-0 bg-gradient-to-r from-pink-600 to-purple-600 opacity-0 transition-opacity duration-300 group-hover:opacity-100 rounded-xl"></span>
                <div className="relative z-10">
                  {state === "playing" ? (
                    <Pause className="h-5 w-5 group-hover:scale-110 transition-transform duration-300" />
                  ) : (
                    <Play className="h-5 w-5 group-hover:scale-110 transition-transform duration-300" />
                  )}
                </div>
              </Button>
              
              <Button
                onClick={handleRestart}
                className="group relative flex-1 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 border-0 rounded-xl py-3 transition-all duration-300 hover:scale-105 transform-gpu shadow-lg hover:shadow-2xl hover:shadow-blue-500/25"
              >
                <span className="absolute inset-0 bg-gradient-to-r from-cyan-600 to-blue-600 opacity-0 transition-opacity duration-300 group-hover:opacity-100 rounded-xl"></span>
                <div className="relative z-10">
                  <RotateCcw className="h-5 w-5 group-hover:scale-110 group-hover:rotate-180 transition-all duration-300" />
                </div>
              </Button>
              
              <Button
                onClick={resetGame}
                className="group relative flex-1 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 border-0 rounded-xl py-3 transition-all duration-300 hover:scale-105 transform-gpu shadow-lg hover:shadow-2xl hover:shadow-gray-500/25"
              >
                <span className="absolute inset-0 bg-gradient-to-r from-gray-700 to-gray-600 opacity-0 transition-opacity duration-300 group-hover:opacity-100 rounded-xl"></span>
                <div className="relative z-10">
                  <Upload className="h-5 w-5 group-hover:scale-110 transition-transform duration-300" />
                </div>
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
