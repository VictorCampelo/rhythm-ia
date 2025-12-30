import { MutableRefObject } from 'react';
import type { ClickablePoint } from '../../../../lib/types/game-canvas-types';
import { adjustColor } from '../color-utils';
import { VisualEffects } from '../types';

const PULSE_FREQUENCY = 0.015;
const PULSE_BASE = 0.9;
const FADE_OUT_MISS_DURATION = 800;
const FUSE_CURVE_AMPLITUDE = 0.15;
const NORMAL_GROUP_OPACITY = 0.12;
const UNBURNT_FUSE_OPACITY = 0.2;
const BURNT_FUSE_OPACITY = 0.85;

// Cache DPI for performance
let cachedDpr = 1;
if (typeof globalThis.window !== 'undefined') {
  cachedDpr = Math.min(globalThis.window.devicePixelRatio || 1, 3);
}

const getResponsiveValues = (canvas: HTMLCanvasElement, isMobile: boolean) => {
  // Use display dimensions (CSS pixels) for responsive calculations
  const displayWidth = canvas.width / cachedDpr;
  const displayHeight = canvas.height / cachedDpr;
  const canvasArea = displayWidth * displayHeight;
  const baseArea = 800 * 600;
  const scaleFactor = Math.sqrt(canvasArea / baseArea);

  return {
    shadowBlur: Math.max(6, Math.min(20, 15 * scaleFactor)),
    lineWidthNext: isMobile
      ? Math.max(2, 3 * scaleFactor)
      : Math.max(3, 4 * scaleFactor),
    lineWidthNormal: isMobile
      ? Math.max(1, 1.5 * scaleFactor)
      : Math.max(1.5, 2.5 * scaleFactor),
    sparkRadius: {
      min: Math.max(2, 3 * scaleFactor),
      max: Math.max(4, 8 * scaleFactor),
    },
    dpr: cachedDpr,
    displayWidth,
    displayHeight,
  };
};

const drawFuseLine = (
  ctx: CanvasRenderingContext2D,
  start: { x: number; y: number },
  end: { x: number; y: number },
  controlX: number,
  controlY: number,
  color: string,
  lineWidth: number,
  opacity: number,
  isBurnt: boolean = false
) => {
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.quadraticCurveTo(controlX, controlY, end.x, end.y);
  ctx.strokeStyle = isBurnt ? adjustColor(color, { brightness: 25 }) : color;
  ctx.lineWidth = lineWidth;
  ctx.globalAlpha = opacity;
  ctx.stroke();
};

const drawFuseSpark = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  intensity: number = 1
) => {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  const coreAlpha = Math.min(1, 0.95 * intensity);
  const midAlpha = Math.min(1, 0.7 * intensity);

  gradient.addColorStop(0, `rgba(255, 255, 255, ${coreAlpha})`);
  gradient.addColorStop(0.3, `rgba(255, 220, 120, ${midAlpha})`);
  gradient.addColorStop(0.7, `rgba(255, 180, 80, ${midAlpha * 0.5})`);
  gradient.addColorStop(1, `rgba(255, 150, 50, 0)`);

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  if (intensity > 1.1) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.min(0.6, (intensity - 1) * 0.8);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
};

const calculateQuadraticPoint = (
  t: number,
  start: { x: number; y: number },
  control: { x: number; y: number },
  end: { x: number; y: number }
) => {
  const tInv = 1 - t;
  return {
    x: tInv * tInv * start.x + 2 * tInv * t * control.x + t * t * end.x,
    y: tInv * tInv * start.y + 2 * tInv * t * control.y + t * t * end.y,
  };
};

const getGroupVisibility = (
  points: ClickablePoint[],
  currentTime: number,
  appearTime: number,
  hitWindow: number,
  isEditing: boolean
) => {
  if (isEditing) return points;

  const maxFadeOutTime = hitWindow + FADE_OUT_MISS_DURATION;
  return points.filter(point => {
    const timeDiff = point.time - currentTime;
    return timeDiff <= appearTime && timeDiff >= -maxFadeOutTime;
  });
};

export const drawGroupConnections = (
  ctx: CanvasRenderingContext2D,
  points: ClickablePoint[],
  currentTime: number,
  appearTime: number,
  hitWindow: number,
  isMobile: boolean,
  performanceMode: boolean,
  _nextEffectId: MutableRefObject<number>,
  _visualEffectsRef: MutableRefObject<VisualEffects>,
  isEditing?: boolean
) => {
  if (points.length < 2) return;

  const canvas = ctx.canvas;
  const responsive = getResponsiveValues(canvas, isMobile);
  const groups: { [key: string]: ClickablePoint[] } = {};

  const visiblePoints = getGroupVisibility(
    points,
    currentTime,
    appearTime,
    hitWindow,
    isEditing || false
  );

  for (const point of visiblePoints) {
    if (!groups[point.groupId]) {
      groups[point.groupId] = [];
    }
    groups[point.groupId].push(point);
  }

  if (Object.keys(groups).length === 0) return;

  ctx.save();
  const isHighQuality = !performanceMode;
  const pulse = (Math.sin(currentTime * PULSE_FREQUENCY) + 1) * PULSE_BASE;

  for (const groupId in groups) {
    const group = groups[groupId];
    if (group.length < 2) continue;

    const sortedGroup = group.sort((a, b) => a.number - b.number);
    const groupColor = sortedGroup[0].color;
    const isNextGroup = sortedGroup.some(p => p.isNextInSequence);

    if (isHighQuality && isNextGroup) {
      ctx.shadowColor = groupColor;
      ctx.shadowBlur = responsive.shadowBlur;
      ctx.globalCompositeOperation = 'lighter';
    }

    for (let i = 0; i < sortedGroup.length - 1; i++) {
      const current = sortedGroup[i];
      const next = sortedGroup[i + 1];

      // Use display dimensions (CSS pixels) for proper rendering with DPI scaling
      const currentPx = {
        x: current.x * responsive.displayWidth,
        y: current.y * responsive.displayHeight,
      };
      const nextPx = {
        x: next.x * responsive.displayWidth,
        y: next.y * responsive.displayHeight,
      };

      const dx = nextPx.x - currentPx.x;
      const dy = nextPx.y - currentPx.y;
      const distance = Math.hypot(dx, dy);

      if (distance <= 0) continue;

      const controlPoint = {
        x: currentPx.x + dx * 0.5 - dy * FUSE_CURVE_AMPLITUDE,
        y: currentPx.y + dy * 0.5 + dx * FUSE_CURVE_AMPLITUDE,
      };

      if (isHighQuality && isNextGroup) {
        const totalDuration = next.time - current.time;
        let progress = 0;

        if (totalDuration > 0) {
          const rawProgress = (currentTime - current.time) / totalDuration;
          progress = Math.max(0, Math.min(1, rawProgress));
        }

        drawFuseLine(
          ctx,
          currentPx,
          nextPx,
          controlPoint.x,
          controlPoint.y,
          groupColor,
          responsive.lineWidthNormal,
          UNBURNT_FUSE_OPACITY
        );

        if (progress > 0 && progress <= 1) {
          const adjustedProgress = Math.min(progress, 0.99);
          const fuseHead = calculateQuadraticPoint(
            adjustedProgress,
            currentPx,
            controlPoint,
            nextPx
          );
          const partialControl = {
            x:
              (1 - adjustedProgress) * currentPx.x +
              adjustedProgress * controlPoint.x,
            y:
              (1 - adjustedProgress) * currentPx.y +
              adjustedProgress * controlPoint.y,
          };

          drawFuseLine(
            ctx,
            currentPx,
            fuseHead,
            partialControl.x,
            partialControl.y,
            groupColor,
            responsive.lineWidthNext,
            BURNT_FUSE_OPACITY + pulse * 0.1,
            true
          );

          const timeToNext = next.time - currentTime;
          const sparkIntensityBase = progress >= 0.95 ? 1.2 : 0.7;
          let sparkIntensity = sparkIntensityBase + pulse * 0.3;

          let sparkRadius =
            responsive.sparkRadius.min +
            (responsive.sparkRadius.max - responsive.sparkRadius.min) *
              sparkIntensity;

          if (timeToNext <= 100 && timeToNext >= -50) {
            const beatProximity = Math.max(0, 1 - Math.abs(timeToNext) / 150);
            sparkRadius *= 1 + beatProximity * 0.6;
            sparkIntensity *= 1 + beatProximity * 0.4;
          }

          ctx.globalAlpha = Math.min(1, 0.8 * sparkIntensity);
          drawFuseSpark(
            ctx,
            fuseHead.x,
            fuseHead.y,
            sparkRadius,
            sparkIntensity
          );
        }
      } else {
        drawFuseLine(
          ctx,
          currentPx,
          nextPx,
          controlPoint.x,
          controlPoint.y,
          groupColor,
          responsive.lineWidthNormal,
          NORMAL_GROUP_OPACITY
        );
      }
    }

    if (isHighQuality) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.shadowBlur = 0;
    }
  }

  ctx.restore();
};
