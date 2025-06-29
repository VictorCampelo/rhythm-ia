"use client";

import { Progress } from "@/components/ui/progress";

interface LoadingScreenProps {
  analysis: string;
  progress: number;
}

const LoadingIcon = () => (
  <div className="relative w-20 h-20">
    {[...Array(4)].map((_, i) => (
      <div
        key={i}
        className="absolute inset-0 rounded-full bg-purple-500 opacity-60 animate-pulse"
        style={{ animationDelay: `${i * 250}ms` }}
      ></div>
    ))}
    <div className="absolute inset-2 bg-slate-900 rounded-full"></div>
  </div>
);

export default function LoadingScreen({ analysis, progress }: LoadingScreenProps) {
  return (
    <div className="h-96 flex flex-col items-center justify-center space-y-8 text-white animate-fade-in-up">
      <LoadingIcon />
      <div className="text-center space-y-2">
        <p className="text-2xl font-semibold tracking-wide">
          {analysis || "Analisando música..."}
        </p>
        <p className="text-gray-400">Preparando o palco...</p>
      </div>
      <div className="w-80">
        <Progress
          value={progress}
          className="h-3 bg-white/10 [&>*]:bg-gradient-to-r [&>*]:from-purple-500 [&>*]:to-pink-500 transition-all duration-500"
        />
        <div className="flex justify-between text-sm text-gray-400 mt-2">
          <span>{progress}%</span>
          <span>
            {progress < 50 ? "Processando áudio..." : "Quase pronto!"}
          </span>
        </div>
      </div>
    </div>
  );
}
