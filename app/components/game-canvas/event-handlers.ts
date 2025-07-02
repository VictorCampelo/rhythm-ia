import { MutableRefObject } from "react";
import { GameState } from "../../lib/game-state";
import { MusicPlayer } from "../../lib/music-player";
import { MousePosition, HitEffectResult, VisualEffects } from "./types";
import { showHitEffect } from "./visual-effects";
import { audioFeedback } from "../../lib/audio-feedback";

const getHitColor = (accuracy: string): string => {
  switch (accuracy.toLowerCase()) {
    case "perfect":
      return "#FF1493"; // Deep Pink
    case "good":
      return "#00FF7F"; // Spring Green
    case "ok":
      return "#00BFFF"; // Deep Sky Blue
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
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = (event.clientX - rect.left) * scaleX;
  const y = (event.clientY - rect.top) * scaleY;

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
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = (event.clientX - rect.left) * scaleX;
  const y = (event.clientY - rect.top) * scaleY;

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
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (touch.clientX - rect.left) * scaleX;
    const y = (touch.clientY - rect.top) * scaleY;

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
