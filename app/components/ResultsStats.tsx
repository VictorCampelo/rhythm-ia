"use client";
import { useRef } from "react";
import {
  Award,
  Target,
  Trophy,
  Flame,
  Sparkles,
  Zap,
  Share2,
} from "lucide-react";
import html2canvas from "html2canvas";
import { Button } from "@/components/ui/button";
import ShareCard from "./ShareCard";

interface ResultsStatsProps {
  score: string | null;
  combo: string | null;
  maxCombo: string | null;
  accuracy: string | null;
  accuracyNum: number;
  isExcellentPerformance: boolean;
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | null;
  colorClass: string;
  gradientFrom: string;
  gradientTo: string;
  delay: number;
}

const StatCard = ({
  icon,
  label,
  value,
  colorClass,
  gradientFrom,
  gradientTo,
  delay,
}: StatCardProps) => {
  const numericValue = parseFloat(value?.replace(/[^0-9.]/g, "") || "0");
  const isHighScore = numericValue > 80;

  return (
    <div
      className="group relative p-6 rounded-2xl backdrop-blur-xl border border-gray-700/50 transform hover:scale-105 transition-all duration-500 hover:shadow-2xl overflow-hidden"
      style={{
        background: `linear-gradient(135deg, ${gradientFrom}15, ${gradientTo}10)`,
        animationDelay: `${delay}ms`,
      }}
    >
      {/* Background glow effect */}
      <div
        className={`absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-20 transition-opacity duration-500`}
        style={{
          background: `linear-gradient(135deg, ${gradientFrom}, ${gradientTo})`,
        }}
      ></div>

      {/* Sparkle effects for high scores */}
      {isHighScore && (
        <>
          <Sparkles className="absolute top-2 right-2 w-4 h-4 text-yellow-400 animate-pulse" />
          <Zap className="absolute top-2 left-2 w-3 h-3 text-blue-400 animate-ping" />
        </>
      )}

      {/* Icon container */}
      <div
        className={`relative z-10 w-14 h-14 flex items-center justify-center rounded-2xl mb-4 mx-auto transition-all duration-500 group-hover:scale-110`}
        style={{
          background: `linear-gradient(135deg, ${gradientFrom}40, ${gradientTo}30)`,
        }}
      >
        <div className="relative">
          {icon}
          {/* Icon glow */}
          <div className={`absolute inset-0 ${colorClass} opacity-50 blur-sm`}>
            {icon}
          </div>
        </div>
      </div>

      {/* Label */}
      <div className="relative z-10 text-center mb-3">
        <span className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors duration-300">
          {label}
        </span>
      </div>

      {/* Value */}
      <div className="relative z-10 text-center">
        <span
          className={`text-3xl sm:text-4xl font-black ${colorClass} group-hover:scale-110 transition-transform duration-300 inline-block`}
        >
          {value || "0"}
        </span>
      </div>

      {/* Bottom glow line */}
      <div
        className={`absolute bottom-0 inset-x-0 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
        style={{
          background: `linear-gradient(90deg, transparent, ${gradientFrom}, ${gradientTo}, transparent)`,
        }}
      ></div>
    </div>
  );
};

export default function ResultsStats({
  score,
  combo,
  maxCombo,
  accuracy,
  accuracyNum,
  isExcellentPerformance,
}: ResultsStatsProps) {
  const shareCardContainerRef = useRef<HTMLDivElement>(null);

  const handleShare = async () => {
    const elementToCapture = shareCardContainerRef.current?.querySelector(
      "#share-card"
    ) as HTMLElement;

    if (!elementToCapture) return;

    try {
      const canvas = await html2canvas(elementToCapture, {
        backgroundColor: null,
        useCORS: true,
        scale: 2,
      });

      canvas.toBlob(async (blob) => {
        if (!blob) return;

        const file = new File([blob], "rhythm-game-results.png", {
          type: "image/png",
        });
        const shareData = {
          title: "Confira meu resultado no Rhythm Game!",
          text: `Eu fiz ${score} pontos com ${accuracy}% de precisão!`,
          files: [file],
        };

        if (navigator.canShare && navigator.canShare(shareData)) {
          await navigator.share(shareData);
        } else {
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "rhythm-game-results.png";
          a.click();
          URL.revokeObjectURL(url);
        }
      }, "image/png");
    } catch (error) {
      console.error("Oops, something went wrong!", error);
    }
  };

  return (
    <div className="relative w-full max-w-5xl mx-auto">
      <div
        ref={shareCardContainerRef}
        className="absolute top-0 -left-[9999px] p-4"
      >
        <ShareCard score={score} maxCombo={maxCombo} accuracy={accuracy} />
      </div>

      <div className="p-4 bg-transparent">
        {isExcellentPerformance && (
          <>
            <div className="absolute -top-10 -left-10 w-20 h-20 bg-yellow-400/20 rounded-full blur-2xl animate-pulse"></div>
            <div className="absolute -top-5 -right-5 w-16 h-16 bg-green-400/20 rounded-full blur-xl animate-bounce"></div>
            <div className="absolute -bottom-5 left-1/2 w-24 h-24 bg-purple-400/20 rounded-full blur-2xl animate-ping"></div>
          </>
        )}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          <StatCard
            icon={<Trophy size={28} />}
            label="Pontuação"
            value={score}
            colorClass="text-yellow-400"
            gradientFrom="#facc15"
            gradientTo="#f59e0b"
            delay={0}
          />
          <StatCard
            icon={<Flame size={28} />}
            label="Max Combo"
            value={maxCombo ? `${maxCombo}x` : "0x"}
            colorClass="text-orange-400"
            gradientFrom="#fb923c"
            gradientTo="#ea580c"
            delay={100}
          />
          <StatCard
            icon={<Award size={28} />}
            label="Combo Final"
            value={combo ? `${combo}x` : "0x"}
            colorClass="text-pink-400"
            gradientFrom="#f472b6"
            gradientTo="#ec4899"
            delay={200}
          />
          <StatCard
            icon={<Target size={28} />}
            label="Precisão"
            value={accuracy ? `${accuracy}%` : "0%"}
            colorClass="text-green-400"
            gradientFrom="#4ade80"
            gradientTo="#22c55e"
            delay={300}
          />
        </div>
        {isExcellentPerformance && (
          <div className="mt-6 flex justify-center">
            <div className="relative px-6 py-3 bg-gradient-to-r from-yellow-600 via-orange-600 to-red-600 rounded-full border border-yellow-400/50 animate-pulse">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-200" />
                <span className="text-white font-bold text-sm">
                  🎉 PERFORMANCE EXCEPCIONAL! 🎉
                </span>
                <Sparkles className="w-5 h-5 text-yellow-200" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/30 via-orange-400/30 to-red-400/30 rounded-full blur-lg"></div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 flex justify-center">
        <Button
          onClick={handleShare}
          className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-gradient-to-r from-blue-600 to-purple-600 rounded-full overflow-hidden transition-all duration-300 hover:scale-105 focus:outline-none focus:ring-4 focus:ring-blue-300"
        >
          <Share2 className="w-5 h-5 mr-2 transition-transform duration-300 group-hover:rotate-12" />
          Compartilhar Resultado
        </Button>
      </div>
    </div>
  );
}
