"use client";

import { useMemo, useEffect, useState } from "react";
import GameCanvas from "@/components/game-canvas/GameCanvas";
import { GameState } from "@/lib/processing/game-processing/game-state";
import { GenerationResult } from "@/lib/types/game-canvas-types";

interface Props {
  generationResult: GenerationResult;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  isMobile: boolean;
  highQuality?: boolean;
  onPointPositionChange: (pointId: string, x: number, y: number) => void;
}

export default function StudioPreviewCanvas({
  generationResult,
  audioRef,
  isMobile,
  highQuality = false,
  onPointPositionChange,
}: Props) {
  const [playing, setPlaying] = useState(false);
  const gameState = useMemo(
    () =>
      new GameState(
        generationResult.points,
        isMobile,
        generationResult.settings
      ),
    [generationResult, isMobile]
  );
  const musicPlayer = useMemo(
    () => ({
      getCurrentTime: () => audioRef.current?.currentTime || 0,
      isPlaying: playing,
    }),
    [audioRef, playing]
  );

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onPause);
    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onPause);
    };
  }, [audioRef]);

  return (
    <GameCanvas
      gameState={gameState}
      musicPlayer={musicPlayer as any}
      isPlaying={playing}
      isMobile={isMobile}
      combo={0}
      performanceMode={!highQuality}
      isStudioMode={true}
      onPointUpdate={onPointPositionChange}
    />
  );
}
