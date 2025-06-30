"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Pause,
  Play,
  RotateCcw,
  Music,
  Headphones,
  Trophy,
  Flame,
  Settings,
  Zap,
  ZapOff,
} from "lucide-react";
import GameCanvas from "./game-canvas";
import CoreAudioProcessor from "../lib/audio";
import { GameState } from "../lib/game-state";
import { MusicPlayer } from "../lib/music-player";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

interface RhythmGameProps {
  songName: string | null;
  uploadedUrl: string | null;
  fileName: string | null;
}

export default function RhythmGame({ songName, uploadedUrl, fileName }: RhythmGameProps) {
  const [state, setState] = useState<
    "loading" | "countdown" | "playing" | "paused" | "finished"
  >("loading");
  const [performanceMode, setPerformanceMode] = useState(false);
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
    // Initialize the audio processor once on mount.
    // This is crucial to avoid creating multiple AudioContexts, which can crash the browser.
    audioProc.current = new CoreAudioProcessor();
    return () => {
      // Dispose of the audio processor and its AudioContext on unmount.
      audioProc.current?.dispose();
    };
  }, []);

  useEffect(() => {
    const check = () =>
      setIsMobile(window.innerWidth < 768 || "ontouchstart" in window);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    if (songName) {
      startPreloaded(songName);
    } else if (uploadedUrl && fileName) {
      startUploaded(uploadedUrl, fileName);
    } else {
       router.push('/songs');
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

  const startUploaded = async (url: string, name: string) => {
    setState("loading");
    setProgress(0);
    try {
      setAnalysis(`Analisando ${name}...`);
      await new Promise(resolve => setTimeout(resolve, 500));

      // Fetch the audio from the URL and create a File object
      const response = await fetch(url);
      const blob = await response.blob();
      const file = new File([blob], name, { type: blob.type });

      setProgress(20);
      setAnalysis(`Detectando batidas...`);
      await new Promise(resolve => setTimeout(resolve, 300));

      const noteData = await audioProc.current!.processAudio(file, (p: number) => {
        setProgress(20 + p * 0.4);
      });

      setProgress(70);
      setAnalysis(`Preparando jogo...`);
      await new Promise(resolve => setTimeout(resolve, 300));

      game.current = new GameState(noteData, isMobile);
      game.current.onScoreUpdate = (s, c, a) => {
        setScore(s);
        setCombo(c);
        setMaxCombo((m) => Math.max(m, c));
        setAccuracy(a);
      };

      setProgress(85);
      setAnalysis(`Carregando áudio...`);

      player.current = new MusicPlayer(url);
      await player.current.load();

      setProgress(100);
      setAnalysis(`Pronto!`);
      await new Promise(resolve => setTimeout(resolve, 200));

      startCountdown();

    } catch(e) {
        console.error("Error processing uploaded file:", e);
        const errorMessage = e instanceof Error ? e.message : String(e);
        router.push(`/songs?error=${encodeURIComponent(errorMessage)}`);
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
      router.push('/songs');
    }
    if (fileInput.current) fileInput.current.value = "";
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
    player.current?.dispose();
    player.current?.stop();
    game.current?.reset();
    router.push('/songs');
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setAccuracy(100);
    if (fileInput.current) fileInput.current.value = "";
  };

  const onFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    // This logic is now in songs/page.tsx
  };

  if (state === "loading") {
    return (
      <div className="h-full bg-gradient-to-br from-slate-900 to-gray-900 text-white flex items-center justify-center">
        <div className="relative flex h-96 flex-col items-center justify-center space-y-8 text-white overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-pink-900/10 to-orange-900/20 animate-pulse"></div>
          <div className="absolute top-10 left-10 w-32 h-32 bg-purple-500/20 rounded-full blur-3xl animate-bounce"></div>
          <div
            className="absolute bottom-10 right-10 w-40 h-40 bg-pink-500/20 rounded-full blur-3xl animate-pulse"
            style={{ animationDelay: "1s" }}
          ></div>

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

          <div className="relative z-10 text-center space-y-3">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Music className="w-6 h-6 text-purple-400 animate-spin" />
              <p className="text-2xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent">
                {analysis || "Analisando música..."}
              </p>
              <Headphones className="w-6 h-6 text-pink-400 animate-bounce" />
            </div>
            <p className="text-gray-300 animate-pulse">
              Preparando o palco para você arrasar! 🎵
            </p>
          </div>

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
      </div>
    );
  }

  if (state === "countdown") {
    return (
      <div className="h-full bg-gradient-to-br from-slate-900 to-gray-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="mb-4 text-8xl md:text-9xl font-bold text-white animate-pulse drop-shadow-2xl">
            {countdown}
          </div>
          <p className="text-xl md:text-2xl text-gray-300 animate-pulse font-semibold">
            Prepare-se... ⚡
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="h-full bg-gradient-to-br from-slate-900 to-gray-900 text-white overflow-hidden">
        {/* Mobile Layout */}
        <div className="block lg:hidden h-full flex flex-col">
          {/* Mobile Stats Header */}
          <div className="shrink-0 px-3 py-2 bg-black/20 backdrop-blur-md border-b border-gray-700/50">
            <div className="flex justify-between items-center text-xs">
              <div className="flex gap-2">
                <div className="text-center">
                  <div className="text-purple-400 font-medium">Score</div>
                  <div className="text-white font-bold text-sm">
                    {score.toLocaleString()}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-orange-400 font-medium">Combo</div>
                  <div className="text-white font-bold text-sm">{combo}x</div>
                </div>
              </div>
              <div className="flex gap-2">
                <div className="text-center">
                  <div className="text-pink-400 font-medium">Max</div>
                  <div className="text-white font-bold text-sm">{maxCombo}x</div>
                </div>
                <div className="text-center">
                  <div className="text-green-400 font-medium">Acc</div>
                  <div className="text-white font-bold text-sm">
                    {accuracy.toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Canvas */}
          <div className="flex-1 px-2 py-1 min-h-0">
            <div className="h-full rounded-lg overflow-hidden border border-gray-700/50 bg-gray-900/20">
              <GameCanvas
                gameState={game.current}
                musicPlayer={player.current}
                isPlaying={state === "playing"}
                isMobile={isMobile}
                combo={combo}
                performanceMode={performanceMode}
              />
            </div>
          </div>

          {/* Mobile Controls */}
          <div className="shrink-0 px-2 py-2 bg-black/20 backdrop-blur-md border-t border-gray-700/50">
            <div className="flex justify-center gap-2">
              <Button
                onClick={togglePause}
                className="flex-1 max-w-16 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 border-0 rounded-lg py-2"
                disabled={!["playing", "paused"].includes(state)}
              >
                {state === "playing" ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
              </Button>
              <Button
                onClick={handleRestart}
                className="flex-1 max-w-16 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 border-0 rounded-lg py-2"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
              <Button
                onClick={resetGame}
                className="flex-1 max-w-16 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 border-0 rounded-lg py-2"
              >
                <Music className="h-4 w-4" />
              </Button>
              <Button
                onClick={() => setPerformanceMode(!performanceMode)}
                className="flex-1 max-w-16 bg-gradient-to-r from-yellow-600 to-orange-600 border-0 rounded-lg py-2"
                title={
                  performanceMode
                    ? "Desativar Modo Performance"
                    : "Ativar Modo Performance"
                }
              >
                {performanceMode ? (
                  <ZapOff className="h-4 w-4" />
                ) : (
                  <Zap className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Desktop Layout REFACTORED */}
        <div className="hidden lg:flex h-full">
          {/* Main Content - Canvas Area */}
          <div className="flex-1 p-4 min-h-0">
            <div className="w-full h-full overflow-hidden rounded-2xl border border-gray-700/50 bg-black/40 shadow-2xl">
              <GameCanvas
                gameState={game.current}
                musicPlayer={player.current}
                isPlaying={state === "playing"}
                isMobile={isMobile}
                combo={combo}
                performanceMode={performanceMode}
              />
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="w-72 flex flex-col gap-4 p-4 pr-6">
            {/* Stats Card */}
            <div className="rounded-2xl border border-gray-700/50 bg-black/40 p-4 shrink-0">
              <div className="flex items-center gap-2 mb-3">
                <Trophy className="h-5 w-5 text-yellow-400" />
                <h3 className="text-lg font-bold text-white">Estatísticas</h3>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Score</span>
                  <span className="font-bold text-white">{score.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Combo</span>
                  <span className="font-bold text-white">{combo}x</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Max Combo</span>
                  <span className="font-bold text-white">{maxCombo}x</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Precisão</span>
                  <span className="font-bold text-white">{accuracy.toFixed(1)}%</span>
                </div>
              </div>
            </div>

            {/* Combo Indicator */}
            {combo > 10 && (
              <div className="rounded-2xl border border-yellow-500/50 bg-gradient-to-r from-yellow-600/60 to-orange-600/60 p-3 text-center backdrop-blur-md shrink-0">
                <div className="flex items-center justify-center gap-2">
                  <Flame className="h-5 w-5 text-yellow-100" />
                  <span className="text-base font-bold text-white">Em Chamas!</span>
                </div>
              </div>
            )}

            {/* Spacer to push options to the bottom */}
            <div className="flex-grow"></div>

            {/* Controls & Options Card */}
            <div className="rounded-2xl border border-gray-700/50 bg-black/40 p-4 shrink-0">
              <div className="flex items-center gap-2 mb-3">
                <Play className="h-5 w-5 text-blue-400" />
                <h3 className="text-lg font-bold text-white">Controles</h3>
              </div>
              <div className="space-y-2">
                 <Button
                    onClick={togglePause}
                    className="w-full rounded-md border-0 bg-gradient-to-r from-purple-600 to-pink-600 py-2 hover:from-purple-700 hover:to-pink-700 text-sm h-10 shrink-0"
                    disabled={!["playing", "paused"].includes(state)}
                  >
                    <div className="flex items-center justify-center gap-2">
                      {state === "playing" ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="h-4 w-4" />
                      )}
                      <span>
                        {state === "playing" ? "Pausar" : "Continuar"}
                      </span>
                    </div>
                  </Button>
                  <Button
                    onClick={handleRestart}
                    className="w-full rounded-md border-0 bg-gradient-to-r from-blue-600 to-cyan-600 py-2 hover:from-blue-700 hover:to-cyan-700 text-sm h-10 shrink-0"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <RotateCcw className="h-4 w-4" />
                      <span>Reiniciar</span>
                    </div>
                  </Button>
                  <Button
                    onClick={resetGame}
                    className="w-full rounded-md border-0 bg-gradient-to-r from-gray-600 to-gray-700 py-2 hover:from-gray-700 hover:to-gray-800 text-sm h-10 shrink-0"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <Music className="h-4 w-4" />
                      <span>Menu</span>
                    </div>
                  </Button>
              </div>

              <div className="border-t border-white/10 my-4"></div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Settings className="h-5 w-5 text-gray-400" />
                  <h3 className="text-lg font-bold text-white">Opções</h3>
                </div>
                <div className="rounded-lg bg-white/5 p-3 flex items-center justify-between">
                  <label
                    htmlFor="perf-mode"
                    className="text-sm font-medium text-gray-300"
                  >
                    Modo Performance
                  </label>
                  <Switch
                    id="perf-mode"
                    checked={performanceMode}
                    onCheckedChange={setPerformanceMode}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
