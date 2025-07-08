import { Button } from "@/components/ui/button";
import GameCanvas from "@/components/game-canvas/GameCanvas";
import { GameState } from "@/lib/processing/game-processing/game-state";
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
  artworkUrl: string | null;
}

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
  artworkUrl,
}: MobileLayoutProps) {
  return (
    <div className="flex flex-col h-full overflow-hidden bg-gray-900">
      <div className="shrink-0 px-3 py-2 bg-black/30 backdrop-blur-md border-b border-gray-700/50">
        <div className="flex justify-between items-center text-xs">
          <div className="flex gap-2 items-center">
            <div className="text-center">
              <div className="text-purple-400 font-medium tracking-wide">
                Score
              </div>
              <div className="text-white font-bold text-base leading-tight">
                {score.toLocaleString()}
              </div>
            </div>
            <div className="text-center">
              <div className="text-orange-400 font-medium tracking-wide">
                Combo
              </div>
              <div className="text-white font-bold text-base leading-tight">
                {combo}x
              </div>
            </div>
          </div>
          <div className="flex gap-2 items-center">
            <div className="text-center">
              <div className="text-pink-400 font-medium tracking-wide">Max</div>
              <div className="text-white font-bold text-base leading-tight">
                {maxCombo}x
              </div>
            </div>
            <div className="text-center">
              <div className="text-green-400 font-medium tracking-wide">
                Acc
              </div>
              <div className="text-white font-bold text-base leading-tight">
                {accuracy.toFixed(1)}%
              </div>
            </div>
          </div>
        </div>
      </div>

      {isMobile ? (
        <div className="flex-1 min-h-0 relative">
          <div className="absolute inset-0 w-full h-full">
            <GameCanvas
              gameState={gameState}
              musicPlayer={musicPlayer}
              isPlaying={state === "playing"}
              isMobile={isMobile}
              combo={combo}
              performanceMode={performanceMode}
              artworkUrl={artworkUrl}
            />
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex items-center justify-center p-2 sm:p-4">
          <div className="w-full max-w-[1280px] aspect-video relative rounded-lg overflow-hidden shadow-lg bg-black">
            <GameCanvas
              gameState={gameState}
              musicPlayer={musicPlayer}
              isPlaying={state === "playing"}
              isMobile={isMobile}
              combo={combo}
              performanceMode={performanceMode}
              artworkUrl={artworkUrl}
            />
          </div>
        </div>
      )}

      <div className="shrink-0 px-2 py-2 bg-black/30 backdrop-blur-md border-t border-gray-700/50">
        <div className="flex justify-center items-center gap-2">
          <Button
            onClick={togglePause}
            className="flex-1 bg-gradient-to-br from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 border-0 rounded-lg h-12"
            disabled={!["playing", "paused"].includes(state)}
            size="icon"
          >
            {state === "playing" ? (
              <Pause className="h-6 w-6" />
            ) : (
              <Play className="h-6 w-6" />
            )}
          </Button>
          <Button
            onClick={handleRestart}
            className="flex-1 bg-gradient-to-br from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 border-0 rounded-lg h-12"
            size="icon"
          >
            <RotateCcw className="h-6 w-6" />
          </Button>
          <Button
            onClick={resetGame}
            className="flex-1 bg-gradient-to-br from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 border-0 rounded-lg h-12"
            size="icon"
          >
            <Music className="h-6 w-6" />
          </Button>
          <Button
            onClick={() => setPerformanceMode(!performanceMode)}
            className="flex-1 bg-gradient-to-br from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 border-0 rounded-lg h-12"
            title={
              performanceMode
                ? "Desativar Modo Performance"
                : "Ativar Modo Performance"
            }
            size="icon"
          >
            {performanceMode ? (
              <ZapOff className="h-6 w-6" />
            ) : (
              <Zap className="h-6 w-6" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
