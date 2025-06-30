import { Headphones, Music } from "lucide-react";

interface GameLoadingScreenProps {
  analysis: string;
  progress: number;
}

/**
 * Renders the loading screen displayed while a song is being processed.
 * It shows a visualizer animation, the current analysis step, and a progress bar.
 * @param analysis - The current analysis step text (e.g., "Analisando áudio...").
 * @param progress - The current loading progress percentage (0-100).
 */
export default function GameLoadingScreen({
  analysis,
  progress,
}: GameLoadingScreenProps) {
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
