"use client";
import { useSearchParams, useRouter } from "next/navigation";
import ResultsStats from "../components/ResultsStats";
import { Trophy, Home, Play } from "lucide-react";

// Component that uses useSearchParams wrapped in Suspense
export function ResultsContent() {
  const params = useSearchParams();
  const score = params.get("score");
  const combo = params.get("combo");
  const maxCombo = params.get("maxCombo");
  const accuracy = params.get("accuracy");
  const router = useRouter();
  const songName = params.get("songName");
  const isUploaded = params.get("uploaded") === "true";

  // Determine overall performance for additional effects
  const scoreNum = parseFloat(score?.replace(/[^0-9]/g, "") || "0");
  const accuracyNum = parseFloat(accuracy?.replace(/[^0-9.]/g, "") || "0");
  const isExcellentPerformance = scoreNum > 80000 && accuracyNum > 90;

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-900 via-purple-900/20 to-gray-900 text-white overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/30 via-slate-900 to-slate-900"></div>
      <div className="absolute top-20 -left-20 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-20 -right-20 w-80 h-80 bg-pink-500/20 rounded-full blur-3xl animate-pulse animation-delay-1000"></div>

      <div className="relative z-10 w-full max-w-6xl mx-auto text-center space-y-8">
        {/* Header */}
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Trophy className="w-8 h-8 text-yellow-400" />
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black bg-gradient-to-r from-yellow-400 via-orange-400 to-pink-400 bg-clip-text text-transparent">
              Resultados
            </h1>
            <Trophy className="w-8 h-8 text-yellow-400" />
          </div>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto">
            Veja como você se saiu nesta partida!
          </p>
        </div>

        {/* Results Stats */}
        <div className="my-12">
          <ResultsStats
            score={score}
            combo={combo}
            maxCombo={maxCombo}
            accuracy={accuracy}
            accuracyNum={accuracyNum}
            isExcellentPerformance={isExcellentPerformance}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row justify-center gap-4 mt-12">
          <button
            onClick={() => {
              if (isUploaded) {
                router.push("/game?useSession=true");
              } else if (songName) {
                router.push(`/game?songName=${songName}`);
              } else {
                // Fallback to song selection
                router.push("/songs");
              }
            }}
            className="group relative inline-flex items-center justify-center gap-3 px-8 py-4 text-lg font-bold text-white bg-gradient-to-r from-purple-600 via-pink-600 to-purple-700 rounded-2xl overflow-hidden transition-all duration-500 ease-out hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/50 transform-gpu backdrop-blur-sm border border-purple-400/20"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-pink-600 via-purple-600 to-orange-500 opacity-0 transition-opacity duration-500 group-hover:opacity-100"></span>
            <span className="absolute inset-0 bg-white/10 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left"></span>
            <Play className="w-5 h-5 relative z-10 group-hover:scale-110 transition-transform duration-300" />
            <span className="relative z-10">Jogar de Novo</span>
          </button>

          <button
            onClick={() => router.push("/")}
            className="group relative inline-flex items-center justify-center gap-3 px-8 py-4 text-lg font-bold text-white bg-gradient-to-r from-gray-700 via-gray-600 to-gray-700 rounded-2xl overflow-hidden transition-all duration-500 ease-out hover:scale-105 hover:shadow-2xl hover:shadow-gray-500/30 transform-gpu backdrop-blur-sm border border-gray-500/20"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-gray-600 via-slate-600 to-gray-600 opacity-0 transition-opacity duration-500 group-hover:opacity-100"></span>
            <span className="absolute inset-0 bg-white/10 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left"></span>
            <Home className="w-5 h-5 relative z-10 group-hover:scale-110 transition-transform duration-300" />
            <span className="relative z-10">Menu Principal</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// Loading fallback component
export function ResultsLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-900 to-gray-900 text-white">
      <div className="text-center space-y-4">
        <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl mx-auto animate-pulse"></div>
        <p className="text-lg text-gray-300">Carregando resultados...</p>
      </div>
    </div>
  );
}
