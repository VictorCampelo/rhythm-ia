"use client";

import { Award, Flame, Target, Trophy, Zap, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";

interface ScoreDisplayProps {
  score: number;
  combo: number;
  maxCombo: number;
  accuracy: number;
}

const InfoPill = ({ icon, value, label, colorClass, bgClass }: { 
  icon: React.ReactNode, 
  value: string, 
  label: string, 
  colorClass: string,
  bgClass: string 
}) => (
  <div className={`group relative flex justify-between items-center p-3 sm:p-4 rounded-xl ${bgClass} border border-white/10 hover:border-white/20 transition-all duration-300 hover:scale-105 transform-gpu backdrop-blur-sm`}>
    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl"></div>
    <span className={`flex items-center gap-2 sm:gap-3 ${colorClass} relative z-10`}>
      <div className="p-1.5 rounded-lg bg-white/10">
        {icon}
      </div>
      <span className="font-medium text-sm sm:text-base">{label}</span>
    </span>
    <span className={`font-black text-lg sm:text-xl ${colorClass} relative z-10`}>{value}</span>
  </div>
);

export default function ScoreDisplay({ score, combo, maxCombo, accuracy }: ScoreDisplayProps) {
  const getScoreColor = (score: number) => {
    if (score >= 100000) return "from-yellow-400 via-orange-400 to-red-400";
    if (score >= 50000) return "from-purple-400 via-pink-400 to-orange-400";
    if (score >= 25000) return "from-blue-400 via-purple-400 to-pink-400";
    return "from-gray-400 via-purple-400 to-pink-400";
  };

  const getComboEffect = (combo: number) => {
    if (combo >= 50) return "animate-pulse";
    if (combo >= 25) return "animate-bounce";
    return "";
  };

  return (
    <Card className="relative p-4 sm:p-6 bg-gradient-to-br from-gray-900/95 to-gray-800/95 border border-gray-700/50 rounded-2xl backdrop-blur-xl shadow-2xl overflow-hidden">
      {/* Background glow effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-600/10 via-pink-600/5 to-orange-600/10 animate-pulse"></div>
      
      {/* Header */}
      <div className="relative z-10 flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center animate-pulse">
            <Trophy className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white text-lg sm:text-xl">Score</h3>
            <p className="text-xs text-gray-400">Pontuação Atual</p>
          </div>
        </div>
        <TrendingUp className="w-5 h-5 text-green-400" />
      </div>

      {/* Main Score */}
      <div className="relative z-10 mb-8">
        <div className={`text-4xl sm:text-5xl md:text-6xl font-black text-center bg-gradient-to-r ${getScoreColor(score)} bg-clip-text text-transparent tracking-wider ${getComboEffect(combo)}`}>
          {score.toLocaleString()}
        </div>
        {combo > 10 && (
          <div className="flex items-center justify-center gap-2 mt-2">
            <Zap className="w-4 h-4 text-yellow-400 animate-bounce" />
            <span className="text-sm text-yellow-400 font-semibold animate-pulse">Em chamas!</span>
            <Zap className="w-4 h-4 text-yellow-400 animate-bounce animation-delay-200" />
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="relative z-10 space-y-3 sm:space-y-4">
        <InfoPill 
          icon={<Flame size={18} />} 
          value={`${combo}x`} 
          label="Combo" 
          colorClass="text-orange-400" 
          bgClass="bg-gradient-to-r from-orange-600/20 to-red-600/20"
        />
        <InfoPill 
          icon={<Award size={18} />} 
          value={`${maxCombo}x`} 
          label="Max Combo" 
          colorClass="text-pink-400" 
          bgClass="bg-gradient-to-r from-pink-600/20 to-purple-600/20"
        />
        <InfoPill 
          icon={<Target size={18} />} 
          value={`${accuracy.toFixed(1)}%`} 
          label="Precisão" 
          colorClass="text-green-400" 
          bgClass="bg-gradient-to-r from-green-600/20 to-emerald-600/20"
        />
      </div>
      
      {/* Bottom glow */}
      <div className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent"></div>
    </Card>
  );
}
