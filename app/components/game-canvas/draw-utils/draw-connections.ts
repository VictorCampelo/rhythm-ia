import { MutableRefObject } from "react";
import type { ClickablePoint } from "../../../lib/shared/types";
import { adjustColor } from "../color-utils";
import { VisualEffects } from "../types";

const PULSE_FREQUENCY = 0.02;
const PULSE_BASE = 0.85;
const SHADOW_BLUR = 5;
const MOBILE_LINE_WIDTH_NEXT = 2;
const DESKTOP_LINE_WIDTH_NEXT = 6;
const MOBILE_LINE_WIDTH_NORMAL = 2;
const DESKTOP_LINE_WIDTH_NORMAL = 6
const NEXT_GROUP_OPACITY_BASE = 0.9;
const NEXT_GROUP_OPACITY_PULSE = 0.1;
const NORMAL_GROUP_OPACITY = 0.08;
const NORMAL_GROUP_OPACITY_SUFFIX = "66";
const BRIGHTNESS_ADJUSTMENT = 150;

const FADE_OUT_MISS_DURATION = 800; // From draw-circle.ts

const FUSE_SPARK_MIN_RADIUS = 5;
const FUSE_SPARK_MAX_RADIUS = 12;
const FUSE_SPARK_COLOR_INNER = "rgba(255, 255, 255, 1)";
const FUSE_SPARK_COLOR_OUTER = "rgba(255, 220, 150, 0)";
const UNBURNT_FUSE_OPACITY = 0.35;
const BURNT_FUSE_OPACITY = 0.7;
const FUSE_LINE_WIDTH_MULTIPLIER = 1.2;
const FUSE_CURVE_AMPLITUDE = 0.2;
const IMPACT_FADE_DURATION = 200; // ms for the new impact effect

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
 */
export const drawGroupConnections = (
  ctx: CanvasRenderingContext2D,
  points: ClickablePoint[],
  currentTime: number,
  appearTime: number,
  hitWindow: number,
  isMobile: boolean,
  performanceMode: boolean,
  nextEffectId: MutableRefObject<number>,
  visualEffectsRef: MutableRefObject<VisualEffects>
) => {
  if (points.length < 2) return;

  const canvas = ctx.canvas;
  const groups: { [key: string]: ClickablePoint[] } = {};
  points.forEach((point) => {
    if (!groups[point.groupId]) {
      groups[point.groupId] = [];
    }
    groups[point.groupId].push(point);
  });

  ctx.save();
  const isHighQuality = !performanceMode;

  Object.values(groups).forEach((group) => {
    if (group.length < 2) return;

    const sortedGroup = [...group].sort((a, b) => a.number - b.number);
    const groupColor = sortedGroup[0].color;
    const isNextGroup = sortedGroup.some((p) => p.isNextInSequence);

    // Make filter more lenient to prevent connections from disappearing early
    const maxFadeOutTime = hitWindow + FADE_OUT_MISS_DURATION;
    const visiblePoints = sortedGroup.filter((point) => {
      const timeDiff = point.time - currentTime;
      return timeDiff <= appearTime && timeDiff >= -maxFadeOutTime;
    });

    if (visiblePoints.length < 2) return;

    const pulse = (Math.sin(currentTime * PULSE_FREQUENCY) + 1) * PULSE_BASE;

            if (!performanceMode && isNextGroup) {
          ctx.shadowColor = groupColor;
          ctx.shadowBlur = SHADOW_BLUR;
          ctx.globalCompositeOperation = "lighter";
        }

    for (let i = 0; i < visiblePoints.length - 1; i++) {
      const current = visiblePoints[i];
      const next = visiblePoints[i + 1];

      const currentPx = {
        x: (current.x * canvas.width) | 0,
        y: (current.y * canvas.height) | 0,
      };
      const nextPx = {
        x: (next.x * canvas.width) | 0,
        y: (next.y * canvas.height) | 0,
      };

      const dx = nextPx.x - currentPx.x;
      const dy = nextPx.y - currentPx.y;
      const distance = Math.hypot(dx, dy);

      if (distance > 0) {
        const controlX = (currentPx.x + dx * 0.5 - dy * FUSE_CURVE_AMPLITUDE) | 0;
        const controlY = (currentPx.y + dy * 0.5 + dx * FUSE_CURVE_AMPLITUDE) | 0;

        if (!performanceMode && isNextGroup) {
          const totalDuration = next.time - current.time;
          let linearProgress = 0;
          if (totalDuration > 0) {
            linearProgress = Math.max(0, Math.min(1, (currentTime - current.time) / totalDuration));
          }

          ctx.beginPath();
          ctx.moveTo(currentPx.x, currentPx.y);
          ctx.quadraticCurveTo(controlX, controlY, nextPx.x, nextPx.y);
          ctx.strokeStyle = groupColor;
          ctx.lineWidth = isMobile ? MOBILE_LINE_WIDTH_NORMAL : DESKTOP_LINE_WIDTH_NORMAL;
          ctx.globalAlpha = UNBURNT_FUSE_OPACITY;
          ctx.stroke();

          if (linearProgress > 0 && linearProgress < 1) {
            const t = linearProgress;
            const tInv = 1 - t;
            const fuseHeadX = (tInv * tInv * currentPx.x + 2 * tInv * t * controlX + t * t * nextPx.x) | 0;
            const fuseHeadY = (tInv * tInv * currentPx.y + 2 * tInv * t * controlY + t * t * nextPx.y) | 0;

            ctx.beginPath();
            ctx.moveTo(currentPx.x, currentPx.y);
            ctx.quadraticCurveTo(tInv * currentPx.x + t * controlX, tInv * currentPx.y + t * controlY, fuseHeadX, fuseHeadY);
            ctx.strokeStyle = adjustColor(groupColor, { brightness: 30 });
            ctx.lineWidth = isMobile ? MOBILE_LINE_WIDTH_NEXT : DESKTOP_LINE_WIDTH_NEXT;
            ctx.globalAlpha = BURNT_FUSE_OPACITY + pulse * 0.15;
            ctx.stroke();

            const sparkRadius = (FUSE_SPARK_MIN_RADIUS + (FUSE_SPARK_MAX_RADIUS - FUSE_SPARK_MIN_RADIUS) * pulse * 0.7) | 0;
            ctx.fillStyle = "#FFFFFF";
            ctx.globalAlpha = 0.8;
            ctx.beginPath();
            ctx.arc(fuseHeadX, fuseHeadY, sparkRadius, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          ctx.beginPath();
          ctx.moveTo(currentPx.x, currentPx.y);
          ctx.quadraticCurveTo(controlX, controlY, nextPx.x, nextPx.y);
          ctx.strokeStyle = `${groupColor}${NORMAL_GROUP_OPACITY_SUFFIX}`;
          ctx.lineWidth = isMobile ? MOBILE_LINE_WIDTH_NORMAL : DESKTOP_LINE_WIDTH_NORMAL;
          ctx.globalAlpha = NORMAL_GROUP_OPACITY;
          ctx.stroke();
        }
      }
    }
    if (!performanceMode) {
      ctx.globalCompositeOperation = "source-over";
      ctx.shadowBlur = 0;
    }
  });

  ctx.restore();
};
