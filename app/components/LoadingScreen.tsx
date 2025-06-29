"use client";

import { Progress } from "@/components/ui/progress";
import { Music, Headphones, Zap, Sparkles } from "lucide-react";

interface LoadingScreenProps {
  analysis: string;
  progress: number;
}

const LoadingIcon = () => (
  <div className="relative w-24 h-24">
    {/* Outer rotating rings */}
    {[...Array(3)].map((_, i) => (
      <div
        key={i}
        className="absolute inset-0 rounded-full border-2 border-transparent animate-spin"
        style={{
          animationDelay: `${i * 0.3}s`,
          animationDuration: `${2 + i * 0.5}s`,
          borderImage: `linear-gradient(${45 + i * 120}deg, #8b5cf6, #ec4899, #f59e0b) 1`,
        }}
      >
        <div className="w-full h-full rounded-full border-2 border-transparent bg-gradient-to-r from-purple-500/30 via-pink-500/30 to-orange-500/30"></div>
      </div>
    ))}
    
    {/* Center pulsing core */}
    <div className="absolute inset-4 bg-gradient-to-br from-purple-600 via-pink-600 to-orange-600 rounded-full animate-pulse shadow-lg">
      <div className="absolute inset-1 bg-slate-900 rounded-full flex items-center justify-center">
        <Music className="w-6 h-6 text-purple-400 animate-bounce" />
      </div>
    </div>
    
    {/* Floating sparkles */}
    <Sparkles className="absolute -top-2 -right-2 w-4 h-4 text-yellow-400 animate-ping" />
    <Zap className="absolute -bottom-2 -left-2 w-4 h-4 text-blue-400 animate-pulse" />
  </div>
);

export default function LoadingScreen({ analysis, progress }: LoadingScreenProps) {
  return (
    <div className="relative h-96 flex flex-col items-center justify-center space-y-8 text-white overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-pink-900/10 to-orange-900/20 animate-pulse"></div>
      <div className="absolute top-20 left-20 w-32 h-32 bg-purple-500/20 rounded-full blur-3xl animate-bounce"></div>
      <div className="absolute bottom-20 right-20 w-40 h-40 bg-pink-500/20 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
      <div className="absolute top-40 right-40 w-20 h-20 bg-orange-500/20 rounded-full blur-2xl animate-ping" style={{animationDelay: '2s'}}></div>
      
      {/* Loading animation */}
      <div className="relative z-10">
        <LoadingIcon />
      </div>
      
      {/* Loading text */}
      <div className="relative z-10 text-center space-y-3">
        <div className="flex items-center justify-center gap-3 mb-2">
          <Headphones className="w-6 h-6 text-pink-400 animate-bounce" />
          <p className="text-2xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent">
            {analysis || "Analisando música..."}
          </p>
          <Music className="w-6 h-6 text-purple-400 animate-spin" style={{animationDuration: '3s'}} />
        </div>
        <p className="text-gray-300 animate-pulse font-medium">
          Preparando o palco para você arrasar! 🎵✨
        </p>
      </div>
      
      {/* Progress section */}
      <div className="relative z-10 w-80 max-w-full px-4">
        {/* Modern progress bar */}
        <div className="relative h-4 bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 rounded-full overflow-hidden shadow-inner border border-gray-600/50">
          <div 
            className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 transition-all duration-500 ease-out rounded-full shadow-lg relative"
            style={{ width: `${progress}%` }}
          >
            {/* Shimmer effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse rounded-full"></div>
            {/* Progress glow */}
            <div className="absolute inset-0 bg-gradient-to-r from-purple-400/50 via-pink-400/50 to-orange-400/50 blur-sm rounded-full"></div>
          </div>
        </div>
        
        {/* Progress info */}
        <div className="flex justify-between items-center text-sm mt-3">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
            <span className="text-purple-300 font-semibold">{progress}%</span>
          </div>
          <span className="text-gray-300 font-medium">
            {progress < 30 ? "🎵 Processando áudio..." : 
             progress < 70 ? "🎼 Analisando ritmo..." : 
             "🚀 Quase pronto!"}
          </span>
        </div>
        
        {/* Loading stages indicator */}
        <div className="flex justify-center mt-4 gap-2">
          {[0, 1, 2, 3].map((stage) => (
            <div
              key={stage}
              className={`w-2 h-2 rounded-full transition-all duration-500 ${
                progress > stage * 25 
                  ? 'bg-gradient-to-r from-purple-400 to-pink-400 scale-110' 
                  : 'bg-gray-600 scale-100'
              }`}
            ></div>
          ))}
        </div>
      </div>
    </div>
  );
}
