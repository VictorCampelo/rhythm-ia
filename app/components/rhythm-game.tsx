"use client";
import { useState, useRef, useEffect } from "react";
import {
  Pause,
  Play,
  RotateCcw,
  Upload,
  Eye,
  Music,
  Smartphone,
  Target,
  Zap,
  Headphones,
  Volume2,
  Star,
  Trophy,
  Flame,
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
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-slate-950 to-black text-white relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/30 via-purple-900/20 to-transparent"></div>
      <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23FF6B9D' fill-opacity='0.03'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-40"></div>

      <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-8 relative z-10">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 rounded-full bg-gradient-to-r from-pink-600/80 to-violet-700/80 shadow-lg shadow-pink-500/20 backdrop-blur-sm border border-pink-500/20">
              <Music className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-5xl sm:text-6xl font-black bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 via-pink-400 to-violet-400 tracking-tight drop-shadow-2xl">
              BEAT<span className="text-white">SYNC</span>
            </h1>
            <div className="p-3 rounded-full bg-gradient-to-r from-cyan-600/80 to-blue-700/80 shadow-lg shadow-cyan-400/20 backdrop-blur-sm border border-cyan-500/20">
              <Headphones className="w-8 h-8 text-white" />
            </div>
          </div>
          <p className="text-lg text-cyan-200/80 font-medium mb-6">
            Sinta o ritmo, domine o beat
          </p>
          <div className="flex flex-wrap justify-center gap-6 text-sm">
            {[
              {
                icon: Volume2,
                label: "Audio Inteligente",
                color: "from-pink-600/60 to-rose-700/60",
                border: "border-pink-500/30",
              },
              {
                icon: Eye,
                label: "Visual Dinâmico",
                color: "from-purple-600/60 to-violet-700/60",
                border: "border-purple-500/30",
              },
              {
                icon: Target,
                label: "Precisão Total",
                color: "from-cyan-600/60 to-blue-700/60",
                border: "border-cyan-500/30",
              },
              {
                icon: Zap,
                label: "Combo System",
                color: "from-yellow-600/60 to-orange-700/60",
                border: "border-yellow-500/30",
              },
              {
                icon: Smartphone,
                label: "Mobile Ready",
                color: "from-green-600/60 to-emerald-700/60",
                border: "border-green-500/30",
              },
            ].map(({ icon: Icon, label, color, border }) => (
              <div
                key={label}
                className={`flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r ${color} ${border} backdrop-blur-sm shadow-lg`}
              >
                <Icon className="w-4 h-4" />
                <span className="font-medium">{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mt-8">
          <div className="lg:col-span-3">
            {state === "menu" && (
              <div className="space-y-6">
                <div className="flex items-center gap-3 mb-6">
                  <Star className="w-6 h-6 text-yellow-400" />
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-cyan-300 to-pink-300 bg-clip-text text-transparent">
                    Escolha Sua Vibe
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {PRELOADED_SONGS.map((s) => (
                    <Card
                      key={s.name}
                      onClick={() => startPreloaded(s.name)}
                      className="group p-6 bg-gradient-to-br from-gray-900/90 to-slate-900/80 border border-pink-400/20 rounded-3xl hover:border-cyan-400/40 cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-pink-500/20 backdrop-blur-xl"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-white mb-1 group-hover:text-cyan-300 transition-colors">
                            {s.title}
                          </h3>
                          <p className="text-pink-300/80 font-medium">
                            {s.artist}
                          </p>
                          <div className="flex items-center gap-2 mt-3">
                            <div className="flex gap-1">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className="w-3 h-3 fill-yellow-400 text-yellow-400"
                                />
                              ))}
                            </div>
                            <span className="text-xs text-cyan-400 font-medium">
                              PREMIUM
                            </span>
                          </div>
                        </div>
                        <div className="p-3 rounded-full bg-gradient-to-r from-pink-600/80 to-violet-700/80 group-hover:from-cyan-500/80 group-hover:to-blue-600/80 transition-all duration-300 group-hover:scale-110 shadow-lg backdrop-blur-sm">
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
                <div className="relative">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-r from-cyan-500/80 to-pink-600/80 animate-pulse shadow-lg shadow-pink-500/30"></div>
                  <div className="absolute inset-0 w-20 h-20 rounded-full bg-gradient-to-r from-cyan-500/80 to-pink-600/80 animate-ping opacity-20"></div>
                </div>
                <p className="text-2xl font-bold text-center bg-gradient-to-r from-cyan-300 to-pink-400 bg-clip-text text-transparent">
                  {analysis || "Analisando sua música..."}
                </p>
                <div className="w-80 space-y-2">
                  <Progress
                    value={progress}
                    className="h-3 bg-gray-900/60 [&>*]:bg-gradient-to-r [&>*]:from-cyan-500 [&>*]:to-pink-600 rounded-full shadow-inner border border-gray-800/50"
                  />
                  <p className="text-center text-cyan-300 text-sm font-medium">
                    {progress}% completo
                  </p>
                </div>
              </div>
            )}

            {["playing", "paused", "finished", "countdown"].includes(state) && (
              <div className="relative rounded-3xl overflow-hidden border border-pink-400/20 shadow-2xl shadow-purple-500/10">
                {state === "countdown" && (
                  <div className="absolute inset-0 bg-gradient-to-br from-gray-950/95 to-slate-950/95 flex items-center justify-center z-20 backdrop-blur-sm">
                    <div className="text-center">
                      <div className="text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-pink-400 mb-4 animate-bounce drop-shadow-2xl">
                        {countdown > 0 ? countdown : "🎵"}
                      </div>
                      {countdown === 0 && (
                        <p className="text-2xl font-bold text-cyan-300 animate-pulse">
                          VAMOS NESSA!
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

          <div className="lg:col-span-1">
            {state === "menu" && (
              <GameSidebar
                onFileUpload={onFileUpload}
                onStartUploadedGame={startUploaded}
                fileInputRef={fileInput}
                audioFile={audioFile}
                isMobile={isMobile}
              />
            )}

            {["playing", "paused", "finished", "countdown"].includes(state) && (
              <div className="space-y-4">
                <Card className="p-4 bg-gradient-to-br from-gray-900/90 to-slate-900/80 backdrop-blur-xl border border-pink-400/20 rounded-2xl shadow-lg shadow-purple-500/10">
                  <div className="flex items-center gap-2 mb-4">
                    <Trophy className="w-5 h-5 text-yellow-400" />
                    <h3 className="font-bold text-lg text-white">Score</h3>
                  </div>
                  <div className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-pink-400 mb-4">
                    {score.toLocaleString()}
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-cyan-200/80 flex items-center gap-1">
                        <Flame className="w-4 h-4 text-orange-400" />
                        Combo
                      </span>
                      <span className="font-bold text-orange-400">
                        {combo}x
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-cyan-200/80">Max Combo</span>
                      <span className="font-bold text-pink-400">
                        {maxCombo}x
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-cyan-200/80">Precisão</span>
                      <span className="font-bold text-green-400">
                        {accuracy.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </Card>

                <Card className="p-4 bg-gradient-to-br from-gray-900/90 to-slate-900/80 backdrop-blur-xl border border-pink-400/20 rounded-2xl shadow-lg shadow-purple-500/10 hidden lg:block">
                  <h3 className="font-bold text-lg mb-4 text-white flex items-center gap-2">
                    <Target className="w-5 h-5 text-cyan-400" />
                    Controles
                  </h3>
                  <div className="space-y-3">
                    <Button
                      onClick={togglePause}
                      className="w-full bg-gradient-to-r from-purple-700/80 to-violet-800/80 hover:from-purple-600/80 hover:to-violet-700/80 shadow-lg shadow-purple-500/20 rounded-xl font-semibold border border-purple-500/20"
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
                      className="w-full bg-gradient-to-r from-cyan-700/80 to-blue-800/80 hover:from-cyan-600/80 hover:to-blue-700/80 shadow-lg shadow-cyan-500/20 rounded-xl font-semibold border border-cyan-500/20"
                      disabled={state === "countdown"}
                    >
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Reiniciar
                    </Button>
                    <Button
                      onClick={resetGame}
                      className="w-full bg-gradient-to-r from-pink-700/80 to-rose-800/80 hover:from-pink-600/80 hover:to-rose-700/80 shadow-lg shadow-pink-500/20 rounded-xl font-semibold border border-pink-500/20"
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

        {["playing", "paused", "finished"].includes(state) && (
          <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-gradient-to-t from-gray-950 via-slate-950/95 to-transparent backdrop-blur-xl p-4 border-t border-pink-400/20">
            <div className="flex justify-center gap-3 max-w-sm mx-auto">
              <Button
                onClick={togglePause}
                className="flex-1 bg-gradient-to-r from-purple-700/80 to-violet-800/80 hover:from-purple-600/80 hover:to-violet-700/80 shadow-lg shadow-purple-500/20 rounded-xl border border-purple-500/20"
                disabled={!["playing", "paused"].includes(state)}
                size="lg"
              >
                {state === "playing" ? (
                  <Pause className="w-5 h-5" />
                ) : (
                  <Play className="w-5 h-5" />
                )}
              </Button>
              <Button
                onClick={handleRestart}
                className="flex-1 bg-gradient-to-r from-cyan-700/80 to-blue-800/80 hover:from-cyan-600/80 hover:to-blue-700/80 shadow-lg shadow-cyan-500/20 rounded-xl border border-cyan-500/20"
                size="lg"
              >
                <RotateCcw className="w-5 h-5" />
              </Button>
              <Button
                onClick={resetGame}
                className="flex-1 bg-gradient-to-r from-pink-700/80 to-rose-800/80 hover:from-pink-600/80 hover:to-rose-700/80 shadow-lg shadow-pink-500/20 rounded-xl border border-pink-500/20"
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
