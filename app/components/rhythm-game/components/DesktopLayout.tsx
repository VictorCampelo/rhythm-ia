import { Button } from "@/app/components/ui/button";
import { Switch } from "@/app/components/ui/switch";
import GameCanvas from "@/app/components/game-canvas";
import { GameState } from "@/app/lib/game-state";
import { MusicPlayer } from "@/app/lib/music-player";
import {
  Flame,
  Music,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Trophy,
} from "lucide-react";

interface DesktopLayoutProps {
  gameState: GameState | null;
  musicPlayer: MusicPlayer | null;
  state: "playing" | "paused" | "finished";
  isMobile: boolean;
  combo: number;
  performanceMode: boolean;
  score: number;
  maxCombo: number;
  accuracy: number;
  togglePause: () => void;
  handleRestart: () => void;
  resetGame: () => void;
  setPerformanceMode: (value: boolean) => void;
}

/**
 * Renders the desktop layout for the game, including the game canvas,
 * statistics panel, and control buttons.
 */
export default function DesktopLayout({
  gameState,
  musicPlayer,
  state,
  isMobile,
  combo,
  performanceMode,
  score,
  maxCombo,
  accuracy,
  togglePause,
  handleRestart,
  resetGame,
  setPerformanceMode,
}: DesktopLayoutProps) {
  return (
    <div className="hidden lg:flex h-full">
      {/* Main Content - Canvas Area */}
      <div className="flex-1 p-4 min-h-0">
        <div className="w-full h-full overflow-hidden rounded-2xl border border-gray-700/50 bg-black/40 shadow-2xl">
          <GameCanvas
            gameState={gameState}
            musicPlayer={musicPlayer}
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
              <span className="font-bold text-white">
                {score.toLocaleString()}
              </span>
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
              <span className="font-bold text-white">
                {accuracy.toFixed(1)}%
              </span>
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
                <span>{state === "playing" ? "Pausar" : "Continuar"}</span>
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
  );
}
