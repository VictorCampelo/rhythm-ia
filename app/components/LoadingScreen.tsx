"use client";

import { Progress } from "@/components/ui/progress";
import { Music, Headphones, Zap, Sparkles } from "lucide-react";

interface LoadingScreenProps {
  analysis: string;
  progress: number;
}

const LoadingIcon = () => (
  <div className="relative w-28 h-28">
    {[...Array(3)].map((_, i) => (
      <div
        key={i}
        className="absolute inset-0 rounded-full border-2 border-transparent animate-spin"
        style={{
          animationDelay: `${i * 0.3}s`,
          animationDuration: `${2 + i * 0.5}s`,
          borderImage: `linear-gradient(${45 + i * 120}deg, #ec4899, #f97316, #eab308) 1`,
        }}
      >
        <div className="w-full h-full rounded-full border-2 border-transparent bg-gradient-to-r from-pink-500/30 via-orange-500/30 to-yellow-500/30"></div>
      </div>
    ))}

    <div className="absolute inset-5 bg-gradient-to-br from-pink-600 via-orange-600 to-yellow-600 rounded-full animate-pulse shadow-xl">
      <div className="absolute inset-1 bg-slate-900 rounded-full flex items-center justify-center">
        <Music className="w-7 h-7 text-pink-400 animate-bounce" />
      </div>
    </div>

    <Sparkles className="absolute -top-3 -right-3 w-5 h-5 text-yellow-400 animate-ping" />
    <Zap className="absolute -bottom-3 -left-3 w-5 h-5 text-orange-400 animate-pulse" />
  </div>
);

export default function LoadingScreen({ analysis, progress }: LoadingScreenProps) {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center p-8 text-white overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="absolute inset-0 bg-gradient-to-br from-pink-900/20 via-orange-900/10 to-yellow-900/20 animate-pulse"></div>
      <div className="absolute top-16 left-16 w-36 h-36 bg-pink-500/20 rounded-full blur-3xl animate-bounce"></div>
      <div className="absolute bottom-16 right-16 w-44 h-44 bg-orange-500/20 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
      <div className="absolute top-32 right-32 w-24 h-24 bg-yellow-500/20 rounded-full blur-2xl animate-ping" style={{animationDelay: '2s'}}></div>

      <div className="relative z-10 mb-10">
        <LoadingIcon />
      </div>

      <div className="relative z-10 text-center space-y-6 mb-12 px-4">
        <div className="flex items-center justify-center gap-4 mb-4">
          <Headphones className="w-7 h-7 text-pink-400 animate-bounce" />
          <p className="text-3xl font-bold bg-gradient-to-r from-pink-400 via-orange-400 to-yellow-400 bg-clip-text text-transparent">
            {analysis || "Detectando batidas..."}
          </p>
          <Music className="w-7 h-7 text-orange-400 animate-spin" style={{animationDuration: '3s'}} />
        </div>
        <p className="text-lg text-gray-300 animate-pulse font-medium px-4">
          Preparando o palco para você arrasar! 🎵✨
        </p>
      </div>

      <div className="relative z-10 w-full max-w-md px-6">
        <div className="relative h-5 bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 rounded-full overflow-hidden shadow-inner border border-gray-600/50 mb-5">
          <div
            className="h-full bg-gradient-to-r from-pink-500 via-orange-500 to-yellow-500 transition-all duration-500 ease-out rounded-full shadow-lg relative"
            style={{ width: `${progress}%` }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse rounded-full"></div>
            <div className="absolute inset-0 bg-gradient-to-r from-pink-400/50 via-orange-400/50 to-yellow-400/50 blur-sm rounded-full"></div>
          </div>
        </div>

        <div className="flex justify-between items-center text-sm mb-6 px-2">
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 bg-pink-400 rounded-full animate-pulse"></div>
            <span className="text-pink-300 font-semibold text-base">{progress}%</span>
          </div>
          <span className="text-gray-300 font-medium">
            {progress < 30 ? "🎵 Processando áudio..." :
             progress < 70 ? "🎼 Analisando ritmo..." :
             "🚀 Quase pronto!"}
          </span>
        </div>

        <div className="flex justify-center gap-3">
          {[0, 1, 2, 3].map((stage) => (
            <div
              key={stage}
              className={`w-3 h-3 rounded-full transition-all duration-500 ${
                progress > stage * 25
                  ? 'bg-gradient-to-r from-pink-400 to-orange-400 scale-110 shadow-lg'
                  : 'bg-gray-600 scale-100'
              }`}
            ></div>
          ))}
        </div>
      </div>
    </div>
  );
}
