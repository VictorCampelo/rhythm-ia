"use client";
import { useSearchParams, useRouter } from "next/navigation";
import ResultsStats from "../components/ResultsStats";
import { Trophy, Home, Play, Music } from "lucide-react";
import { Button } from "@/components/ui/button";

// Component that uses useSearchParams wrapped in Suspense
export function ResultsContent() {
  const params = useSearchParams();
  const score = params.get("score");
  const combo = params.get("combo");
  const maxCombo = params.get("maxCombo");
  const accuracy = params.get("accuracy");
  const perfect = params.get("perfect");
  const good = params.get("good");
  const miss = params.get("miss");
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
      <div className="absolute inset-0 bg-grid-slate-800/20 [mask-image:linear-gradient(to_bottom,white_10%,transparent_100%)]"></div>
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/30 via-slate-900 to-slate-900"></div>
      <div className="absolute top-20 -left-20 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-20 -right-20 w-80 h-80 bg-pink-500/20 rounded-full blur-3xl animate-pulse animation-delay-1000"></div>

      <div className="relative z-10 w-full max-w-6xl mx-auto text-center space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black bg-gradient-to-r from-yellow-400 via-orange-400 to-pink-400 bg-clip-text text-transparent">
            Resultados da Partida
          </h1>
          {songName && (
            <div className="flex items-center justify-center gap-2 text-gray-400">
              <Music className="w-5 h-5" />
              <p className="text-lg">{songName}</p>
            </div>
          )}
        </div>

        {/* Results Stats */}
        <div className="my-8">
          <ResultsStats
            score={score}
            combo={combo}
            maxCombo={maxCombo}
            accuracy={accuracy}
            accuracyNum={accuracyNum}
            isExcellentPerformance={isExcellentPerformance}
            perfectHits={perfect}
            goodHits={good}
            missedHits={miss}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Button
            onClick={() => {
              if (isUploaded) {
                router.push("/game?useSession=true");
              } else if (songName) {
                router.push(`/game?songName=${songName}`);
              } else {
                router.push("/songs");
              }
            }}
            variant="default"
            size="lg"
            className="rounded-full"
          >
            <Play className="w-5 h-5 mr-2" />
            Jogar de Novo
          </Button>

          <Button
            onClick={() => router.push("/")}
            variant="outline"
            size="lg"
            className="rounded-full"
          >
            <Home className="w-5 h-5 mr-2" />
            Menu Principal
          </Button>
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
