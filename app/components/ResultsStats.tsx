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
  CheckCircle,
  XCircle,
  ThumbsUp,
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
  perfectHits: string | null;
  goodHits: string | null;
  missedHits: string | null;
  songName: string;
}

const getRank = (score: number, accuracy: number): { rank: string, color: string, message: string } => {
  if (accuracy === 100 && score > 100000) return { rank: 'S+', color: 'text-yellow-400', message: "Perfeição Absoluta!" };
  if (accuracy > 98 && score > 90000) return { rank: 'S', color: 'text-yellow-400', message: "Desempenho Estelar!" };
  if (accuracy > 95 && score > 75000) return { rank: 'A', color: 'text-green-400', message: "Incrível!" };
  if (accuracy > 90 && score > 50000) return { rank: 'B', color: 'text-blue-400', message: "Muito Bom!" };
  if (accuracy > 80 && score > 25000) return { rank: 'C', color: 'text-orange-400', message: "Bom Trabalho!" };
  if (accuracy > 70) return { rank: 'D', color: 'text-gray-400', message: "Continue Praticando!" };
  return { rank: 'E', color: 'text-red-500', message: "Quase lá!" };
};

export default function ResultsStats({
  score,
  maxCombo,
  accuracy,
  accuracyNum,
  perfectHits,
  goodHits,
  missedHits,
  songName,
}: ResultsStatsProps) {
  const shareCardContainerRef = useRef<HTMLDivElement>(null);
  const scoreNum = parseInt(score || "0", 10);
  const rankInfo = getRank(scoreNum, accuracyNum);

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

        const file = new File([blob], "rhyffy-results.png", {
          type: "image/png",
        });
        const shareData = {
          title: "Confira meu resultado no Rhyffy!",
          text: `Eu fiz ${score} pontos com ${accuracy}% de precisão!`,
          files: [file],
        };

        if (navigator.canShare && navigator.canShare(shareData)) {
          await navigator.share(shareData);
        } else {
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "rhyffy-results.png";
          a.click();
          URL.revokeObjectURL(url);
        }
      }, "image/png");
    } catch (error) {
      console.error("Oops, something went wrong!", error);
    }
  };

  const statItems = [
    { icon: <CheckCircle className="text-teal-400" />, label: "Perfect", value: perfectHits || "0" },
    { icon: <ThumbsUp className="text-green-400" />, label: "Good", value: goodHits || "0" },
    { icon: <XCircle className="text-red-500" />, label: "Missed", value: missedHits || "0" },
    { icon: <Flame className="text-orange-400" />, label: "Max Combo", value: `${maxCombo || 0}x` },
  ];

  return (
    <div className="relative w-full max-w-5xl mx-auto flex flex-col items-center gap-8">
      <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16">
        {/* Rank Display */}
        <div className="relative flex flex-col items-center justify-center text-center">
          <div className="absolute -inset-2 rounded-full bg-gradient-to-br from-purple-600/50 to-pink-600/50 blur-xl"></div>
          <div className={`relative text-8xl md:text-9xl font-black ${rankInfo.color} font-mono`}>
            {rankInfo.rank}
          </div>
          <p className="mt-2 text-xl font-bold text-gray-200">{rankInfo.message}</p>
        </div>

        {/* Score and Accuracy */}
        <div className="flex flex-col gap-4 text-center md:text-left">
          <div className="p-4 bg-black/20 rounded-lg">
            <p className="text-sm text-gray-400">Pontuação Final</p>
            <p className="text-5xl font-bold text-white">{parseInt(score || '0').toLocaleString()}</p>
          </div>
          <div className="p-4 bg-black/20 rounded-lg">
            <p className="text-sm text-gray-400">Precisão</p>
            <p className="text-5xl font-bold text-white">{accuracy}%</p>
          </div>
        </div>
      </div>

      {/* Detailed Hit Stats */}
      <div className="w-full max-w-2xl grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-black/20 rounded-xl border border-white/10">
        {statItems.map((item, index) => (
          <div key={index} className="flex flex-col items-center justify-center p-3 bg-black/20 rounded-lg">
            <div className="flex items-center gap-2">
              {item.icon}
              <span className="text-sm text-gray-300">{item.label}</span>
            </div>
            <p className="mt-1 text-2xl font-bold text-white">{item.value}</p>
          </div>
        ))}
      </div>

      <div
        ref={shareCardContainerRef}
        className="absolute top-0 -left-[9999px] p-4"
      >
        <ShareCard score={score} maxCombo={maxCombo} accuracy={accuracy} songName={songName} />
      </div>

      <div className="mt-4 flex justify-center">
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
