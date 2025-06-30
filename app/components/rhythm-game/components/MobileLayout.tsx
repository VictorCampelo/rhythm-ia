import { Button } from "@/components/ui/button";
import GameCanvas from "../../game-canvas";
import { GameState } from "../../../lib/game-state";
import { MusicPlayer } from "../../../lib/music-player";
import { Music, Pause, Play, RotateCcw, Zap, ZapOff } from "lucide-react";

interface MobileLayoutProps {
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
 * Renders the mobile layout for the game, including a compact header for stats,
 * the game canvas, and a footer with control buttons.
 */
export default function MobileLayout({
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
}: MobileLayoutProps) {
  return (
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
            gameState={gameState}
            musicPlayer={musicPlayer}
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
  );
}
