"use client";
import { Award, Target, Trophy, Flame } from 'lucide-react';

interface ResultsStatsProps {
  score: string | null;
  combo: string | null;
  maxCombo: string | null;
  accuracy: string | null;
}

const StatCard = ({ icon, label, value, colorClass }: { icon: React.ReactNode, label: string, value: string | null, colorClass: string }) => (
  <div className="bg-white/10 p-6 rounded-2xl flex flex-col items-center justify-center gap-2 backdrop-blur-sm border border-white/20 transform hover:scale-105 transition-transform duration-300">
    <div className={`w-12 h-12 flex items-center justify-center rounded-full bg-white/10 mb-2 ${colorClass}`}>
      {icon}
    </div>
    <span className="text-lg text-gray-300">{label}</span>
    <span className={`text-4xl font-bold ${colorClass}`}>{value || '0'}</span>
  </div>
);

export default function ResultsStats({ score, combo, maxCombo, accuracy }: ResultsStatsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 w-full max-w-4xl">
      <StatCard
        icon={<Trophy size={28} />}
        label="Pontuação"
        value={score}
        colorClass="text-yellow-400"
      />
      <StatCard
        icon={<Flame size={28} />}
        label="Max Combo"
        value={`${maxCombo}x`}
        colorClass="text-orange-400"
      />
      <StatCard
        icon={<Award size={28} />}
        label="Combo Final"
        value={`${combo}x`}
        colorClass="text-pink-400"
      />
      <StatCard
        icon={<Target size={28} />}
        label="Precisão"
        value={`${accuracy}%`}
        colorClass="text-green-400"
      />
    </div>
  );
}
