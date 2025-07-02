import { MutableRefObject } from "react";
import { GameState } from "../../lib/game-state";
import { MusicPlayer } from "../../lib/music-player";
import { VisualEffects } from "./types";
import { drawCircle, drawGroupConnections } from "./draw-utils";
import { drawBackground, drawFeverEffect } from "./draw-utils/background";
import { updateVisualEffects } from "./visual-effects";

const TARGET_FPS = 60;
const FRAME_TIME = 1000 / TARGET_FPS;
const MAX_FRAME_SKIP = 3;

let lastFrameTime = 0;
let frameCount = 0;
let lastUpdateTime = 0;
let accumulator = 0;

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
  animationFrameRef: MutableRefObject<number | undefined>,
  frameTimeRef?: MutableRefObject<number[]>
) => {
  if (!gameState || !musicPlayer || !isPlaying) return;

  const canvas = canvasRef.current;
  const ctx = canvas?.getContext("2d");
  if (!canvas || !ctx) return;

  const gameLoop = (currentTimestamp: number) => {
    if (!isPlaying) return;

    const deltaTime = currentTimestamp - lastFrameTime;
    lastFrameTime = currentTimestamp;
    frameCount++;

    const musicCurrentTime = musicPlayer.getCurrentTime() * 1000;

    if (deltaTime > 0) {
      accumulator += deltaTime;

      let skipFrames = 0;
      while (accumulator >= FRAME_TIME && skipFrames < MAX_FRAME_SKIP) {
        accumulator -= FRAME_TIME;
        skipFrames++;
      }

      if (skipFrames > 1) {
        console.warn(`Frame skip: ${skipFrames} frames`);
      }
    }

        const shouldRender = deltaTime >= FRAME_TIME * 0.8 || (currentTimestamp - lastUpdateTime) >= FRAME_TIME * 2;

    if (frameTimeRef && deltaTime > 0) {
      frameTimeRef.current.push(deltaTime);
      if (frameTimeRef.current.length > 60) {
        frameTimeRef.current.shift();
      }
    }

    if (shouldRender) {
      lastUpdateTime = currentTimestamp;

      const appearTime = gameState.APPEAR_WINDOW;
      const hitWindow = gameState.OK_WINDOW;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      drawBackground(ctx, musicCurrentTime, combo, isMobile, performanceMode);

      gameState.update(musicCurrentTime);

      const activePoints = gameState.getActivePoints(musicCurrentTime);
      const nextPoint = gameState.getNextPoint();
      const nextGroupId = nextPoint?.groupId;
      const nextGroupNumber = nextPoint?.groupNumber;

      if (activePoints.length > 0) {
        drawGroupConnections(
          ctx,
          activePoints,
          musicCurrentTime,
          appearTime,
          hitWindow,
          isMobile,
          performanceMode,
          nextEffectId,
          visualEffectsRef,
        );

        for (const point of activePoints) {
          drawCircle(
            ctx,
            point,
            musicCurrentTime,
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
        }
      }

      updateVisualEffects(ctx, visualEffectsRef.current, isMobile);

      if (!performanceMode) {
        drawFeverEffect(ctx, musicCurrentTime, combo, performanceMode);
      }
    }

    if (isPlaying) {
      animationFrameRef.current = requestAnimationFrame(gameLoop);
    }
  };

  if (animationFrameRef.current) {
    cancelAnimationFrame(animationFrameRef.current);
  }

  lastFrameTime = performance.now();
  accumulator = 0;
  animationFrameRef.current = requestAnimationFrame(gameLoop);
};
