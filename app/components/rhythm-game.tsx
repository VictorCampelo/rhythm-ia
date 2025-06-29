"use client";
import { useState, useRef, useEffect } from "react";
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

        {/* Main Content */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          {/* Game Area */}
          <div className="xl:col-span-3">
            {state === "menu" && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-white mb-4">
                  Escolha uma música
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {PRELOADED_SONGS.map((song) => (
                    <Card
                      key={song.name}
                      onClick={() => startPreloaded(song.name)}
                      className="p-4 bg-gray-800 border-gray-700 hover:border-purple-500 cursor-pointer transition-all duration-200 hover:bg-gray-750"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-semibold text-white">
                            {song.title}
                          </h3>
                          <p className="text-gray-400">{song.artist}</p>
                          <div className="flex items-center gap-1 mt-2">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className="w-4 h-4 fill-yellow-400 text-yellow-400"
                              />
                            ))}
                          </div>
                        </div>
                        <div className="p-3 rounded-full bg-purple-600 hover:bg-purple-500 transition-colors">
                          <Play className="w-5 h-5 text-white" />
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {state === "loading" && (
              <div className="h-96 flex flex-col items-center justify-center space-y-6">
                <div className="w-16 h-16 rounded-full bg-purple-600 animate-pulse"></div>
                <div className="text-center space-y-2">
                  <p className="text-xl font-semibold text-white">
                    {analysis || "Analisando música..."}
                  </p>
                  <p className="text-gray-400">Preparando o jogo</p>
                </div>
                <div className="w-80">
                  <Progress
                    value={progress}
                    className="h-2 bg-gray-700 [&>*]:bg-purple-600"
                  />
                  <div className="flex justify-between text-sm text-gray-400 mt-2">
                    <span>{progress}%</span>
                    <span>
                      {progress < 50 ? "Processando..." : "Quase pronto!"}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {["playing", "paused", "finished", "countdown"].includes(state) && (
              <div className="relative rounded-lg overflow-hidden border border-gray-700 bg-gray-800">
                {state === "countdown" && (
                  <div className="absolute inset-0 bg-gray-900/95 flex items-center justify-center z-20">
                    <div className="text-center">
                      <div className="text-8xl font-bold text-purple-400 mb-4 animate-bounce">
                        {countdown > 0 ? countdown : "🎵"}
                      </div>
                      {countdown === 0 && (
                        <p className="text-2xl font-semibold text-white">
                          Vamos começar!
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
            )}
          </div>

          {/* Sidebar */}
          <div className="xl:col-span-1">
            {state === "menu" && (
              <div className="sticky top-6">
                <GameSidebar
                  onFileUpload={onFileUpload}
                  onStartUploadedGame={startUploaded}
                  fileInputRef={fileInput}
                  audioFile={audioFile}
                  isMobile={isMobile}
                />
              </div>
            )}

            {["playing", "paused", "finished", "countdown"].includes(state) && (
              <div className="space-y-4 sticky top-6">
                {/* Score Card */}
                <Card className="p-4 bg-gray-800 border-gray-700">
                  <div className="flex items-center gap-2 mb-4">
                    <Trophy className="w-5 h-5 text-yellow-400" />
                    <h3 className="font-semibold text-white">Pontuação</h3>
                  </div>

                  <div className="text-3xl font-bold text-purple-400 mb-4 text-center">
                    {score.toLocaleString()}
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-2 rounded bg-gray-700">
                      <span className="text-white flex items-center gap-2">
                        <Flame className="w-4 h-4 text-orange-400" />
                        Combo
                      </span>
                      <span className="font-bold text-orange-400">
                        {combo}x
                      </span>
                    </div>

                    <div className="flex justify-between items-center p-2 rounded bg-gray-700">
                      <span className="text-white flex items-center gap-2">
                        <Award className="w-4 h-4 text-pink-400" />
                        Max Combo
                      </span>
                      <span className="font-bold text-pink-400">
                        {maxCombo}x
                      </span>
                    </div>

                    <div className="flex justify-between items-center p-2 rounded bg-gray-700">
                      <span className="text-white flex items-center gap-2">
                        <Target className="w-4 h-4 text-green-400" />
                        Precisão
                      </span>
                      <span className="font-bold text-green-400">
                        {accuracy.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </Card>

                {/* Controls Card */}
                <Card className="p-4 bg-gray-800 border-gray-700 hidden lg:block">
                  <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                    <Volume2 className="w-5 h-5 text-purple-400" />
                    Controles
                  </h3>

                  <div className="space-y-3">
                    <Button
                      onClick={togglePause}
                      className="w-full bg-purple-600 hover:bg-purple-500"
                      disabled={!["playing", "paused"].includes(state)}
                    >
                      {state === "playing" ? (
                        <Pause className="w-4 h-4 mr-2" />
                      ) : (
                        <Play className="w-4 h-4 mr-2" />
                      )}
                      {state === "playing" ? "Pausar" : "Continuar"}
                    </Button>

                    <Button
                      onClick={handleRestart}
                      className="w-full bg-blue-600 hover:bg-blue-500"
                      disabled={state === "countdown"}
                    >
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Reiniciar
                    </Button>

                    <Button
                      onClick={resetGame}
                      className="w-full bg-gray-600 hover:bg-gray-500"
                      disabled={state === "countdown"}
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

        {/* Mobile Controls */}
        {["playing", "paused", "finished"].includes(state) && (
          <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur p-4 border-t border-gray-700">
            <div className="flex justify-center gap-3 max-w-sm mx-auto">
              <Button
                onClick={togglePause}
                className="flex-1 bg-purple-600 hover:bg-purple-500"
                disabled={!["playing", "paused"].includes(state)}
              >
                {state === "playing" ? (
                  <Pause className="w-5 h-5" />
                ) : (
                  <Play className="w-5 h-5" />
                )}
              </Button>
              <Button
                onClick={handleRestart}
                className="flex-1 bg-blue-600 hover:bg-blue-500"
              >
                <RotateCcw className="w-5 h-5" />
              </Button>
              <Button
                onClick={resetGame}
                className="flex-1 bg-gray-600 hover:bg-gray-500"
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
