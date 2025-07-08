"use client";
import CountdownScreen from "@/components/rhythm-game/components/CountdownScreen";
import GameLoadingScreen from "@/components/rhythm-game/components/GameLoadingScreen";
import MobileLayout from "@/components/rhythm-game/components/MobileLayout";
import { useGameLogic } from "@/components/rhythm-game/hooks/useGameLogic";
import { Suspense, useEffect, useState } from "react";

export default function GamePage() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkIsMobile = () =>
      setIsMobile(window.innerWidth < 768 || "ontouchstart" in window);
    checkIsMobile();
    window.addEventListener("resize", checkIsMobile);
    return () => window.removeEventListener("resize", checkIsMobile);
  }, []);

  const {
    state,
    performanceMode,
    progress,
    score,
    combo,
    maxCombo,
    accuracy,
    countdown,
    analysis,
    game,
    player,
    setPerformanceMode,
    togglePause,
    handleRestart,
    resetGame,
    artworkUrl,
  } = useGameLogic({ isMobile });

  if (state === "loading") {
    return <GameLoadingScreen analysis={analysis} progress={progress} />;
  }

  if (state === "countdown") {
    return <CountdownScreen countdown={countdown} />;
  }

  const layoutProps = {
    gameState: game.current,
    musicPlayer: player.current,
    state,
    isMobile,
    combo,
    performanceMode,
    score,
    maxCombo,
    accuracy,
    togglePause,
    handleRestart,
    resetGame,
    setPerformanceMode,
    artworkUrl,
  };

  function GamePageContent() {
    return (
      <div className="h-full bg-gradient-to-br from-slate-900 to-gray-900 text-white overflow-hidden">
        <MobileLayout {...layoutProps} />
      </div>
    );
  }

  return (
    <div className="h-full">
      <Suspense
        fallback={
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-slate-900 to-gray-900 text-white">
            Carregando...
          </div>
        }
      >
        <GamePageContent />
      </Suspense>
    </div>
  );
}
