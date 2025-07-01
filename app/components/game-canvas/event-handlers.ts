import { MutableRefObject } from "react";
import { GameState } from "../../lib/game-state";
import { MusicPlayer } from "../../lib/music-player";
import { MousePosition, HitEffectResult, VisualEffects } from "./types";
import { showHitEffect } from "./visual-effects";
import { audioFeedback } from "../../lib/audio-feedback";

const getHitColor = (accuracy: string): string => {
  switch (accuracy.toLowerCase()) {
    case "perfect":
      return "#FFD700"; // Gold
    case "good":
      return "#39FF14"; // Neon Green
    case "ok":
      return "#1E90FF"; // DodgerBlue
    default:
      return "#FFFFFF"; // Fallback to white
  }
};

export const handleMouseMove = (
  event: MouseEvent,
  canvasRef: MutableRefObject<HTMLCanvasElement | null>,
  mousePosRef: MutableRefObject<MousePosition>
) => {
  const canvas = canvasRef.current;
  if (!canvas) return;

  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  mousePosRef.current = { x, y };
};

export const handleCanvasClick = (
  x: number,
  y: number,
  gameState: GameState | null,
  musicPlayer: MusicPlayer | null,
  isPlaying: boolean,
  canvasRef: MutableRefObject<HTMLCanvasElement | null>,
  visualEffectsRef: MutableRefObject<VisualEffects>,
  nextEffectId: MutableRefObject<number>,
  isMobile: boolean,
  performanceMode: boolean
) => {
  if (!gameState || !musicPlayer || !isPlaying) return;
  const canvas = canvasRef.current;
  if (!canvas) return;

  const currentTime = musicPlayer.getCurrentTime() * 1000;
  const result = gameState.handleClick(
    x,
    y,
    currentTime,
    canvas.width,
    canvas.height
  );

  if (result) {
    const hitEffect: HitEffectResult = {
      accuracy: result.accuracy,
      color: getHitColor(result.accuracy),
      x,
      y,
      isPerfect: result.accuracy === "perfect",
    };

    showHitEffect(
      hitEffect,
      visualEffectsRef,
      nextEffectId,
      isMobile,
      performanceMode,
      canvas
    );

    // Play audio feedback
    audioFeedback.playClickSound(result.accuracy);
  }
};

export const handleClick = (
  event: React.MouseEvent<HTMLCanvasElement>,
  gameState: GameState | null,
  musicPlayer: MusicPlayer | null,
  isPlaying: boolean,
  canvasRef: MutableRefObject<HTMLCanvasElement | null>,
  visualEffectsRef: MutableRefObject<VisualEffects>,
  nextEffectId: MutableRefObject<number>,
  isMobile: boolean,
  performanceMode: boolean
) => {
  const canvas = canvasRef.current;
  if (!canvas) return;

  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  handleCanvasClick(
    x,
    y,
    gameState,
    musicPlayer,
    isPlaying,
    canvasRef,
    visualEffectsRef,
    nextEffectId,
    isMobile,
    performanceMode
  );
};

export const handleTouch = (
  event: React.TouchEvent<HTMLCanvasElement>,
  gameState: GameState | null,
  musicPlayer: MusicPlayer | null,
  isPlaying: boolean,
  canvasRef: MutableRefObject<HTMLCanvasElement | null>,
  visualEffectsRef: MutableRefObject<VisualEffects>,
  nextEffectId: MutableRefObject<number>,
  isMobile: boolean,
  performanceMode: boolean
) => {
  event.preventDefault();
  if (event.touches.length > 0) {
    const touch = event.touches[0];
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;

    handleCanvasClick(
      x,
      y,
      gameState,
      musicPlayer,
      isPlaying,
      canvasRef,
      visualEffectsRef,
      nextEffectId,
      isMobile,
      performanceMode
    );
  }
};

export const triggerSpaceClick = (
  mousePosRef: MutableRefObject<MousePosition>,
  gameState: GameState | null,
  musicPlayer: MusicPlayer | null,
  isPlaying: boolean,
  canvasRef: MutableRefObject<HTMLCanvasElement | null>,
  visualEffectsRef: MutableRefObject<VisualEffects>,
  nextEffectId: MutableRefObject<number>,
  isMobile: boolean,
  performanceMode: boolean
) => {
  handleCanvasClick(
    mousePosRef.current.x,
    mousePosRef.current.y,
    gameState,
    musicPlayer,
    isPlaying,
    canvasRef,
    visualEffectsRef,
    nextEffectId,
    isMobile,
    performanceMode
  );
};
