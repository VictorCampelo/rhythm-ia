import type { ClickablePoint } from '../../../../lib/types/game-canvas-types';
import { getBaseRadiusForPoint } from './draw-circle';

const PI2 = Math.PI * 2;

export const drawHoldNote = (
  ctx: CanvasRenderingContext2D,
  point: ClickablePoint,
  currentTime: number,
  isMobile: boolean,
  responsiveScale: number
) => {
  const { x, y, endTime, color, holdProgress, isHolding, wasClicked } = point;
  if (!endTime) return;

  const canvas = ctx.canvas;
  const dpr = window.devicePixelRatio || 1;
  const displayWidth = canvas.width / dpr;
  const displayHeight = canvas.height / dpr;

  const startX = x * displayWidth;
  const startY = y * displayHeight;

  // Para simplificar agora, a hold note fica no mesmo lugar, mas poderíamos ter um endX/endY
  const endX = startX;
  const endY = startY;

  const baseRadius = getBaseRadiusForPoint(point, isMobile, responsiveScale);
  const timeDiff = point.time - currentTime;
  const duration = endTime - point.time;

  // Opacidade baseada no tempo
  let opacity = 1;
  if (timeDiff > 0) {
    opacity = Math.max(0, 1 - timeDiff / 1000);
  } else if (currentTime > endTime) {
    opacity = Math.max(0, 1 - (currentTime - endTime) / 500);
  }

  if (opacity <= 0) return;

  ctx.save();
  ctx.globalAlpha = opacity;

  // 1. Desenhar o Trail (corpo da nota longa)
  if (currentTime >= point.time - 500 && currentTime <= endTime + 500) {
    // Efeito de preenchimento
    const progress = Math.max(
      0,
      Math.min(1, (currentTime - point.time) / duration)
    );

    ctx.beginPath();
    ctx.arc(startX, startY, baseRadius * 1.3, 0, PI2);
    ctx.strokeStyle = color;
    ctx.globalAlpha = opacity * 0.3;
    ctx.lineWidth = 8;
    ctx.stroke();

    if (currentTime >= point.time) {
      ctx.beginPath();
      ctx.arc(
        startX,
        startY,
        baseRadius * 1.3,
        -Math.PI / 2,
        -Math.PI / 2 + PI2 * progress
      );
      ctx.strokeStyle = '#FFFFFF';
      ctx.globalAlpha = opacity;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  }

  // 2. Desenhar brilho se estiver segurando
  if (isHolding) {
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(startX, startY, baseRadius * 1.1, 0, PI2);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  ctx.restore();
};
