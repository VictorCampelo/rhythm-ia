"use client";
import { useEffect, useState } from "react";
import CountdownScreen from "./rhythm-game/components/CountdownScreen";
import GameLoadingScreen from "./rhythm-game/components/GameLoadingScreen";
import MobileLayout from "./rhythm-game/components/MobileLayout";
import { useGameLogic } from "./rhythm-game/hooks/useGameLogic";

export default function RhythmGame() {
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

  return (
    <div className="h-full bg-gradient-to-br from-slate-900 to-gray-900 text-white overflow-hidden">
      <MobileLayout {...layoutProps} />
    </div>
  );
}
