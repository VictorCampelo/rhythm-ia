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
          <div className="h-96 flex flex-col items-center justify-center space-y-6 text-white">
            <div className="w-16 h-16 rounded-full bg-purple-600 animate-pulse"></div>
            <div className="text-center space-y-2">
              <p className="text-xl font-semibold">
                {analysis || "Analisando música..."}
              </p>
              <p className="text-gray-400">Preparando o palco...</p>
            </div>
            <div className="w-80">
              <Progress
                value={progress}
                className="h-2 bg-gray-700 [&>*]:bg-purple-600"
              />
              <div className="flex justify-between text-sm text-gray-400 mt-2">
                <span>{progress}%</span>
                <span>
                  {progress < 50 ? "Processando áudio..." : "Quase pronto!"}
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
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3 relative rounded-lg overflow-hidden border border-gray-700 bg-gray-800">
               {state === "countdown" && (
                <div className="absolute inset-0 bg-gray-900/95 flex items-center justify-center z-20">
                  <div className="text-center text-white">
                    <div className="text-8xl font-bold text-purple-400 mb-4 animate-bounce">
                      {countdown > 0 ? countdown : "🎵"}
                    </div>
                    {countdown === 0 && (
                      <p className="text-2xl font-semibold">
                        Vamos nessa!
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
            <div className="lg:col-span-1">
              <div className="space-y-4 sticky top-24">
                <ScoreDisplay score={score} combo={combo} maxCombo={maxCombo} accuracy={accuracy} />

                {/* Desktop Controls */}
                <div className="p-4 bg-gray-800/50 border border-gray-700 rounded-2xl hidden lg:block backdrop-blur-sm">
                  <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                    <Volume2 className="w-5 h-5 text-purple-400" />
                    Controles
                  </h3>
                  <div className="space-y-3">
                    <Button onClick={togglePause} className="w-full bg-purple-600 hover:bg-purple-500" disabled={!["playing", "paused"].includes(state)}>
                      {state === "playing" ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                      {state === "playing" ? "Pausar" : "Continuar"}
                    </Button>
                    <Button onClick={handleRestart} className="w-full bg-blue-600 hover:bg-blue-500" disabled={state === "countdown"}>
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Reiniciar
                    </Button>
                    <Button onClick={resetGame} className="w-full bg-gray-600 hover:bg-gray-500" disabled={state === "countdown"}>
                      <Upload className="w-4 h-4 mr-2" />
                      Nova Música
                    </Button>
                  </div>
                </div>

              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-gray-900 text-white">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <header className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Music className="w-8 h-8 text-purple-400" />
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              BeatSync
            </h1>
            <Headphones className="w-8 h-8 text-purple-400" />
          </div>
          <p className="text-gray-300 text-lg">
            Rhythm Game - Sinta o beat e domine o ritmo
          </p>
        </header>

        {renderContent()}
      </div>

      {/* Mobile Controls */}
      {["playing", "paused", "finished"].includes(state) && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-gray-900/90 backdrop-blur p-4 border-t border-gray-700 z-40">
          <div className="flex justify-center gap-3 max-w-sm mx-auto">
            <Button onClick={togglePause} className="flex-1 bg-purple-600 hover:bg-purple-500" disabled={!["playing", "paused"].includes(state)}>
              {state === "playing" ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            </Button>
            <Button onClick={handleRestart} className="flex-1 bg-blue-600 hover:bg-blue-500">
              <RotateCcw className="w-5 h-5" />
            </Button>
            <Button onClick={resetGame} className="flex-1 bg-gray-600 hover:bg-gray-500">
              <Upload className="w-5 h-5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
