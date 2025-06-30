"use client";
import { useEffect, useState } from "react";
import CountdownScreen from "./rhythm-game/components/CountdownScreen";
import DesktopLayout from "./rhythm-game/components/DesktopLayout";
import GameLoadingScreen from "./rhythm-game/components/GameLoadingScreen";
import MobileLayout from "./rhythm-game/components/MobileLayout";
import { useGameLogic } from "./rhythm-game/hooks/useGameLogic";

interface RhythmGameProps {
  songName: string | null;
  uploadedUrl: string | null;
  fileName: string | null;
}

/**
 * The main component for the rhythm game screen.
 * It orchestrates the game's state and renders the appropriate UI
 * (loading, countdown, or the main game layout).
 */
export default function RhythmGame({
  songName,
  uploadedUrl,
  fileName,
}: RhythmGameProps) {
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
  } = useGameLogic({ songName, uploadedUrl, fileName, isMobile });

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
  };

  return (
    <div className="h-full bg-gradient-to-br from-slate-900 to-gray-900 text-white overflow-hidden">
      <MobileLayout {...layoutProps} />
      <DesktopLayout {...layoutProps} />
    </div>
  );
}
