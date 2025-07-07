import { MutableRefObject } from "react";
import type { ClickablePoint } from "../../../lib/shared/types";
import { adjustColor } from "../color-utils";
import { VisualEffects } from "../types";

const LINE_WIDTH_INACTIVE_MULTIPLIER = 0.8;
const FADED_COLOR_CONNECTIONS = "#4A4A4A";
const NEXT_GROUP_ALPHA = 0.3;
const FADED_GROUP_ALPHA = 0.15;
const ACTIVE_PULSE_AMPLITUDE = 0.15;
const PULSE_FREQUENCY = 0.01;
const PULSE_BASE = 0.85;
const SHADOW_BLUR = 15;
const MOBILE_LINE_WIDTH_NEXT = 4;
const DESKTOP_LINE_WIDTH_NEXT = 5;
const MOBILE_LINE_WIDTH_NORMAL = 2;
const DESKTOP_LINE_WIDTH_NORMAL = 3;
const NORMAL_GROUP_OPACITY = 0.15;
const NORMAL_GROUP_OPACITY_SUFFIX = "33";

const FADE_OUT_MISS_DURATION = 800;

const FUSE_SPARK_MIN_RADIUS = 3;
const FUSE_SPARK_MAX_RADIUS = 8;
const UNBURNT_FUSE_OPACITY = 0.2;
const BURNT_FUSE_OPACITY = 0.6;
const FUSE_CURVE_AMPLITUDE = 0.1;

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
  const groups: { [key: string]: ClickablePoint[] } = {};

  if (isEditing) {
    for (const point of points) {
      if (!groups[point.groupId]) {
        groups[point.groupId] = [];
      }
      groups[point.groupId].push(point);
    }
  } else {
    const maxFadeOutTime = hitWindow + FADE_OUT_MISS_DURATION;
    for (const point of points) {
      const timeDiff = point.time - currentTime;
      if (timeDiff <= appearTime && timeDiff >= -maxFadeOutTime) {
        if (!groups[point.groupId]) {
          groups[point.groupId] = [];
        }
        groups[point.groupId].push(point);
      }
    }
  }

  const groupKeys = Object.keys(groups);
  if (groupKeys.length === 0) return;

  ctx.save();
  const isHighQuality = !performanceMode;

  const pulse = isHighQuality ?
    PULSE_BASE + Math.sin(currentTime * PULSE_FREQUENCY) * ACTIVE_PULSE_AMPLITUDE :
    1;

  for (let g = 0; g < groupKeys.length; g++) {
    const group = groups[groupKeys[g]];
    if (group.length < 2) continue;

    group.sort((a, b) => a.number - b.number);
    const groupColor = group[0].color;

    let isNextGroup = false;
    for (let i = 0; i < group.length; i++) {
      if (group[i].isNextInSequence) {
        isNextGroup = true;
        break;
      }
    }

    if (isHighQuality && isNextGroup) {
      ctx.shadowColor = groupColor;
      ctx.shadowBlur = SHADOW_BLUR;
      ctx.globalCompositeOperation = "lighter";
    }

    const lineWidth = isMobile
      ? (isNextGroup ? MOBILE_LINE_WIDTH_NEXT : MOBILE_LINE_WIDTH_NORMAL)
      : (isNextGroup ? DESKTOP_LINE_WIDTH_NEXT : DESKTOP_LINE_WIDTH_NORMAL);

    ctx.lineWidth = lineWidth;

    for (let i = 0; i < group.length - 1; i++) {
      const current = group[i];
      const next = group[i + 1];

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

      if (dx === 0 && dy === 0) continue;

      if (isHighQuality) {
        const controlX = currentPx.x + dx * 0.5 - dy * FUSE_CURVE_AMPLITUDE;
        const controlY = currentPx.y + dy * 0.5 + dx * FUSE_CURVE_AMPLITUDE;

        const totalDuration = next.time - current.time;
        const linearProgress = totalDuration > 0
          ? Math.max(0, Math.min(1, (currentTime - current.time) / totalDuration))
          : 0;

        ctx.beginPath();
        ctx.moveTo(currentPx.x, currentPx.y);
        ctx.quadraticCurveTo(controlX, controlY, nextPx.x, nextPx.y);
        ctx.strokeStyle = isNextGroup
          ? groupColor
          : `${groupColor}${NORMAL_GROUP_OPACITY_SUFFIX}`;
        ctx.globalAlpha = UNBURNT_FUSE_OPACITY;
        ctx.stroke();

        if (linearProgress > 0) {
          const t = linearProgress;

          // Quadratic Bezier formula optimized
          const mt = 1 - t;
          const fuseHeadX = mt * mt * currentPx.x + 2 * mt * t * controlX + t * t * nextPx.x;
          const fuseHeadY = mt * mt * currentPx.y + 2 * mt * t * controlY + t * t * nextPx.y;

          // Control point for partial curve
          const partialControlX = mt * currentPx.x + t * controlX;
          const partialControlY = mt * currentPx.y + t * controlY;

          ctx.beginPath();
          ctx.moveTo(currentPx.x, currentPx.y);
          ctx.quadraticCurveTo(partialControlX, partialControlY, fuseHeadX, fuseHeadY);

          if (isNextGroup) {
            ctx.strokeStyle = adjustColor(groupColor, { brightness: 20 });
            ctx.globalAlpha = BURNT_FUSE_OPACITY + pulse * 0.1;
          } else {
            ctx.strokeStyle = groupColor;
            ctx.globalAlpha = BURNT_FUSE_OPACITY * 0.5;
          }
          ctx.stroke();

          if (linearProgress < 1 && isNextGroup) {
            const sparkRadius = FUSE_SPARK_MIN_RADIUS + pulse * (FUSE_SPARK_MAX_RADIUS - FUSE_SPARK_MIN_RADIUS) * 0.5;
            ctx.fillStyle = "#FFFFFF";
            ctx.globalAlpha = 0.7;
            ctx.beginPath();
            ctx.arc(fuseHeadX, fuseHeadY, sparkRadius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else {
        ctx.beginPath();
        ctx.moveTo(currentPx.x, currentPx.y);
        ctx.lineTo(nextPx.x, nextPx.y);
        ctx.strokeStyle = isNextGroup
          ? groupColor
          : `${groupColor}${NORMAL_GROUP_OPACITY_SUFFIX}`;
        ctx.globalAlpha = isNextGroup ? NEXT_GROUP_ALPHA : NORMAL_GROUP_OPACITY;
        ctx.stroke();
      }
    }

    if (isHighQuality && isNextGroup) {
      ctx.globalCompositeOperation = "source-over";
      ctx.shadowBlur = 0;
    }
  }

  ctx.restore();
};
