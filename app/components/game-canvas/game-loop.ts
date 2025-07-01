import { MutableRefObject } from "react";
import { GameState } from "../../lib/game-state";
import { MusicPlayer } from "../../lib/music-player";
import { VisualEffects } from "./types";
import { drawCircle, drawGroupConnections } from "./draw-utils";
import { drawBackground, drawFeverEffect } from "./draw-utils/background";
import { updateVisualEffects } from "./visual-effects";

export const runGameLoop = (
  gameState: GameState | null,
  musicPlayer: MusicPlayer | null,
  isPlaying: boolean,
  canvasRef: MutableRefObject<HTMLCanvasElement | null>,
  visualEffectsRef: MutableRefObject<VisualEffects>,
  nextEffectId: MutableRefObject<number>,
  isMobile: boolean,
  combo: number,
  performanceMode: boolean,
  animationFrameRef: MutableRefObject<number | undefined>
) => {
  if (!gameState || !musicPlayer || !isPlaying) return;

  const canvas = canvasRef.current;
  const ctx = canvas?.getContext("2d");
  if (!canvas || !ctx) return;

  const currentTime = musicPlayer.getCurrentTime() * 1000;

  // Constantes de tempo agora vêm do GameState para garantir consistência.
  const appearTime = gameState.APPEAR_WINDOW;
  const hitWindow = gameState.OK_WINDOW;

  // 1. Limpa e desenha o fundo
  drawBackground(ctx, currentTime, combo, isMobile, performanceMode);

  // 2. Atualiza estado do jogo
  gameState.update(currentTime);

  // 3. Desenha elementos do jogo
  const activePoints = gameState.getActivePoints(currentTime);
  const nextPoint = gameState.getNextPoint();
  const nextGroupId = nextPoint?.groupId;
  const nextGroupNumber = nextPoint?.groupNumber;

  drawGroupConnections(
    ctx,
    activePoints,
    currentTime,
    appearTime,
    hitWindow,
    nextGroupId,
    isMobile,
    performanceMode,
    nextEffectId,
    visualEffectsRef,
  );

  activePoints.forEach((point) => {
    drawCircle(
      ctx,
      point,
      currentTime,
      nextPoint,
      appearTime,
      hitWindow,
      nextGroupId,
      nextGroupNumber,
      isMobile,
      performanceMode,
      nextEffectId,
      visualEffectsRef
    );
  });

  // 4. Atualiza e desenha efeitos visuais
  updateVisualEffects(ctx, visualEffectsRef.current, isMobile);

  // 5. Desenha efeito de febre (combo alto)
  drawFeverEffect(ctx, currentTime, combo, performanceMode);

  // 6. Agenda o próximo frame
  if (isPlaying) {
    animationFrameRef.current = requestAnimationFrame(() =>
      runGameLoop(
        gameState,
        musicPlayer,
        isPlaying,
        canvasRef,
        visualEffectsRef,
        nextEffectId,
        isMobile,
        combo,
        performanceMode,
        animationFrameRef
      )
    );
  }
};
