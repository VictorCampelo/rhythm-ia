import { MutableRefObject } from "react";
import type { ClickablePoint } from "../../../lib/types/game-canvas-types";
import { adjustColor } from "../utils/color-utils";
import { VisualEffects } from "../utils/types";

const PULSE_FREQUENCY = 0.015;
const PULSE_BASE = 0.9;
const FADE_OUT_MISS_DURATION = 800;
const FUSE_CURVE_AMPLITUDE = 0.15;
const NORMAL_GROUP_OPACITY = 0.12;
const UNBURNT_FUSE_OPACITY = 0.2;
const BURNT_FUSE_OPACITY = 0.85;

const getResponsiveValues = (canvas: HTMLCanvasElement, isMobile: boolean) => {
  const canvasArea = canvas.width * canvas.height;
  const baseArea = 800 * 600;
  const scaleFactor = Math.sqrt(canvasArea / baseArea);

  return {
    shadowBlur: Math.max(8, Math.min(30, 20 * scaleFactor)),
    lineWidthNext: isMobile ? Math.max(3, 4 * scaleFactor) : Math.max(4, 5 * scaleFactor),
    lineWidthNormal: isMobile ? Math.max(1.5, 2 * scaleFactor) : Math.max(2, 3 * scaleFactor),
    sparkRadius: {
      min: Math.max(3, 4 * scaleFactor),
      max: Math.max(6, 10 * scaleFactor)
    }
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
  gradient.addColorStop(0, `rgba(255, 255, 255, ${0.9 * intensity})`);
  gradient.addColorStop(0.5, `rgba(255, 200, 100, ${0.6 * intensity})`);
  gradient.addColorStop(1, `rgba(255, 150, 50, 0)`);

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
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
    y: tInv * tInv * start.y + 2 * tInv * t * control.y + t * t * end.y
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

/**
 * Draws connection lines between points belonging to the same group.
 * Lines are drawn only for visible points within the same group and are styled
 * differently if the group is the next one to be played.
 * @param ctx - The canvas 2D rendering context.
 * @param points - An array of all currently active clickable points.
 * @param currentTime - The current time in the song, in milliseconds.
 * @param appearTime - The time window for a point to appear before its hit time.
 * @param hitWindow - The time window around a point's hit time where it can be clicked.
 * @param isMobile - A boolean indicating if the game is running on a mobile device.
 * @param performanceMode - A boolean indicating if performance mode is enabled.
 * @param nextEffectId - A mutable ref to track the ID for the next visual effect.
 * @param visualEffectsRef - A mutable ref to the object holding all visual effects.
 * @param isEditing - A boolean indicating if the drawing is in editing mode.
 */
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

  const visiblePoints = getGroupVisibility(points, currentTime, appearTime, hitWindow, isEditing || false);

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
    const isNextGroup = sortedGroup.some((p) => p.isNextInSequence);

    if (isHighQuality && isNextGroup) {
      ctx.shadowColor = groupColor;
      ctx.shadowBlur = responsive.shadowBlur;
      ctx.globalCompositeOperation = "lighter";
    }

    for (let i = 0; i < sortedGroup.length - 1; i++) {
      const current = sortedGroup[i];
      const next = sortedGroup[i + 1];

      const currentPx = {
        x: current.x * canvas.width,
        y: current.y * canvas.height,
      };
      const nextPx = {
        x: next.x * canvas.width,
        y: next.y * canvas.height,
      };

      const dx = nextPx.x - currentPx.x;
      const dy = nextPx.y - currentPx.y;
      const distance = Math.hypot(dx, dy);

      if (distance <= 0) continue;

      const controlPoint = {
        x: currentPx.x + dx * 0.5 - dy * FUSE_CURVE_AMPLITUDE,
        y: currentPx.y + dy * 0.5 + dx * FUSE_CURVE_AMPLITUDE
      };

      if (isHighQuality && isNextGroup) {
        const totalDuration = next.time - current.time;
        let progress = 0;

        if (totalDuration > 0) {
          progress = Math.max(0, Math.min(1, (currentTime - current.time) / totalDuration));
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

        if (progress > 0 && progress < 1) {
          const fuseHead = calculateQuadraticPoint(progress, currentPx, controlPoint, nextPx);
          const partialControl = {
            x: (1 - progress) * currentPx.x + progress * controlPoint.x,
            y: (1 - progress) * currentPx.y + progress * controlPoint.y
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

          const sparkIntensity = 0.7 + pulse * 0.3;
          const sparkRadius = responsive.sparkRadius.min +
            (responsive.sparkRadius.max - responsive.sparkRadius.min) * sparkIntensity;

          ctx.globalAlpha = 0.8 * sparkIntensity;
          drawFuseSpark(ctx, fuseHead.x, fuseHead.y, sparkRadius, sparkIntensity);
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
      ctx.globalCompositeOperation = "source-over";
      ctx.shadowBlur = 0;
    }
  }

  ctx.restore();
};
