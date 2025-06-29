"use client";

import { Award, Flame, Target, Trophy } from "lucide-react";
import { Card } from "@/components/ui/card";

interface ScoreDisplayProps {
  score: number;
  combo: number;
  maxCombo: number;
  accuracy: number;
}

const InfoPill = ({ icon, value, label, colorClass }: { icon: React.ReactNode, value: string, label: string, colorClass: string }) => (
  <div className={`flex justify-between items-center p-2.5 rounded-lg bg-white/5 ${colorClass}`}>
    <span className="flex items-center gap-2 text-white">
      {icon}
      {label}
    </span>
    <span className="font-bold">{value}</span>
  </div>
);

export default function ScoreDisplay({ score, combo, maxCombo, accuracy }: ScoreDisplayProps) {
  return (
    <Card className="p-4 bg-gray-800/50 border border-gray-700 rounded-2xl backdrop-blur-sm">
      <div className="flex items-center gap-2 mb-4">
        <Trophy className="w-5 h-5 text-yellow-400" />
        <h3 className="font-semibold text-white">Pontuação Atual</h3>
      </div>

      <div className="text-4xl font-bold text-purple-400 mb-5 text-center tracking-wider">
        {score.toLocaleString()}
      </div>

      <div className="space-y-3">
        <InfoPill icon={<Flame size={16} />} value={`${combo}x`} label="Combo" colorClass="text-orange-400" />
        <InfoPill icon={<Award size={16} />} value={`${maxCombo}x`} label="Max Combo" colorClass="text-pink-400" />
        <InfoPill icon={<Target size={16} />} value={`${accuracy.toFixed(1)}%`} label="Precisão" colorClass="text-green-400" />
      </div>
    </Card>
  );
}
