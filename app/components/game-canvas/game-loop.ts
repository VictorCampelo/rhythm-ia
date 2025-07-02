import { MutableRefObject } from "react";
import { GameState } from "../../lib/game-state";
import { MusicPlayer } from "../../lib/music-player";
import { VisualEffects } from "./types";
import { drawCircle, drawGroupConnections } from "./draw-utils";
import { drawBackground, drawFeverEffect } from "./draw-utils/background";
import { updateVisualEffects } from "./visual-effects";
import { performanceMonitor } from "./performance-monitor";

const TARGET_FPS = 60;
const FRAME_TIME = 1000 / TARGET_FPS;
const MAX_DELTA_TIME = FRAME_TIME * 2;
const SYNC_THRESHOLD = 16;

let lastFrameTime = 0;
let frameCount = 0;
let lastMusicTime = 0;
let timeDrift = 0;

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

    const deltaTime = Math.min(currentTimestamp - lastFrameTime, MAX_DELTA_TIME);
    const shouldRender = deltaTime >= FRAME_TIME - SYNC_THRESHOLD;

        if (shouldRender) {
      lastFrameTime = currentTimestamp;
      frameCount++;

      performanceMonitor.updateFrameTime(currentTimestamp);

      if (frameTimeRef && deltaTime > 0) {
        frameTimeRef.current.push(deltaTime);
        if (frameTimeRef.current.length > 30) {
          frameTimeRef.current.shift();
        }
      }

      const musicCurrentTime = musicPlayer.getCurrentTime() * 1000;
      const timeDiff = Math.abs(musicCurrentTime - lastMusicTime);

      if (timeDiff > 50) {
        timeDrift = musicCurrentTime - lastMusicTime;
      }

      lastMusicTime = musicCurrentTime;

      const renderStartTime = performanceMonitor.startRender();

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

      performanceMonitor.endRender(renderStartTime);
    }

    if (isPlaying) {
      animationFrameRef.current = requestAnimationFrame(gameLoop);
    }
  };

  if (animationFrameRef.current) {
    cancelAnimationFrame(animationFrameRef.current);
  }

  lastFrameTime = performance.now();
  lastMusicTime = musicPlayer.getCurrentTime() * 1000;
  timeDrift = 0;
  animationFrameRef.current = requestAnimationFrame(gameLoop);
};
